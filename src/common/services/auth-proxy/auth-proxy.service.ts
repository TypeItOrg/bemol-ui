import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { COMMON_ERROR_MESSAGES } from "@common/constants/error-messages.constants";
import { getApiUnavailableResponse } from "@common/services/auth-proxy/api-unavailable-response.util";
import type { AuthProxyPolicy } from "@common/services/auth-proxy/auth-proxy-policy.types";
import type { RefreshAttempt } from "@common/services/auth-proxy/refresh-attempt.types";
import type { RefreshedTokens } from "@common/services/auth-proxy/refreshed-tokens.types";
import { SessionStatus } from "@common/services/auth-proxy/session-status.types";
import { INSTITUTIONAL_HOST_HEADER } from "@common/services/institutional-host/institutional-host.service";
import { getApiUrlOrThrow } from "@common/utils/get-api-url-or-throw.util";

// Instance-local optimization; the backend replay cache is the cross-instance boundary.
const inFlightRefreshes = new Map<string, Promise<RefreshAttempt>>();

const AUTH_PROXY_REQUEST_TIMEOUT_MS = 15_000;

export async function handleGuestOnlyRoute(request: NextRequest, policy: AuthProxyPolicy, rewriteUrl?: URL): Promise<NextResponse> {
  const accessToken = request.cookies.get(policy.accessTokenCookie)?.value;

  if (accessToken) {
    const sessionStatus = await getSessionStatus(policy.currentUserPath, accessToken, request);

    if (sessionStatus === SessionStatus.VALID) {
      return NextResponse.redirect(policy.getAuthenticatedRedirect(request));
    }

    if (sessionStatus === SessionStatus.UNAVAILABLE) {
      const unavailable = await getApiUnavailableResponse(request);

      return unavailable ?? nextWithRequestHeaders(request, rewriteUrl);
    }
  }

  const refreshToken = request.cookies.get(policy.refreshTokenCookie)?.value;

  if (!refreshToken) {
    const response = nextWithRequestHeaders(request, rewriteUrl);

    if (accessToken) {
      policy.clearCookies(response);
    }

    return response;
  }

  const sharedRefresh = await refreshSession(policy.refreshPath, refreshToken);

  const refreshAttempt = await validateRefreshedSession(sharedRefresh, request, policy);

  if (refreshAttempt.tokens) {
    const response = NextResponse.redirect(policy.getAuthenticatedRedirect(request));

    policy.setRefreshedCookies(response, refreshAttempt.tokens);

    return response;
  }

  if (refreshAttempt.status === undefined || refreshAttempt.status >= 500) {
    const unavailable = await getApiUnavailableResponse(request);

    if (unavailable) {
      return unavailable;
    }
  }

  const response = nextWithRequestHeaders(request, rewriteUrl);

  if (refreshAttempt.status === 401) {
    policy.clearCookies(response);
  }

  return response;
}

export async function handleProtectedRoute(request: NextRequest, policy: AuthProxyPolicy, rewriteUrl?: URL): Promise<NextResponse> {
  if (request.cookies.has(policy.accessTokenCookie)) {
    return nextWithRequestHeaders(request, rewriteUrl);
  }

  const refreshToken = request.cookies.get(policy.refreshTokenCookie)?.value;

  if (!refreshToken) {
    return createUnauthenticatedResponse(request, policy);
  }

  const sharedRefresh = await refreshSession(policy.refreshPath, refreshToken);

  const refreshAttempt = await validateRefreshedSession(sharedRefresh, request, policy);

  if (refreshAttempt.tokens) {
    return createRefreshedSessionResponse(request, policy, refreshAttempt.tokens, rewriteUrl);
  }

  if (refreshAttempt.status === undefined || refreshAttempt.status >= 500) {
    const unavailable = await getApiUnavailableResponse(request);

    if (unavailable) {
      return unavailable;
    }
  }

  return createUnauthenticatedResponse(request, policy, refreshAttempt.status);
}

async function getSessionStatus(currentUserPath: string, accessToken: string, request: NextRequest): Promise<SessionStatus> {
  try {
    const response = await fetch(new URL(currentUserPath, getApiUrlOrThrow()), {
      headers: createProxyBackendHeaders(request, { Authorization: `Bearer ${accessToken}` }),
      cache: "no-store",
      signal: AbortSignal.timeout(AUTH_PROXY_REQUEST_TIMEOUT_MS),
    });

    if (response.ok) {
      return SessionStatus.VALID;
    }

    if (response.status === 401) {
      return SessionStatus.INVALID;
    }

    return SessionStatus.UNAVAILABLE;
  } catch {
    return SessionStatus.UNAVAILABLE;
  }
}

function refreshSession(refreshPath: string, refreshToken: string): Promise<RefreshAttempt> {
  const requestKey = `${refreshPath}:${refreshToken}`;

  const existingRequest = inFlightRefreshes.get(requestKey);

  if (existingRequest) {
    return existingRequest;
  }

  const refreshRequest = performRefresh(refreshPath, refreshToken);

  inFlightRefreshes.set(requestKey, refreshRequest);

  void refreshRequest.then(
    () => removeInFlightRefresh(requestKey, refreshRequest),
    () => removeInFlightRefresh(requestKey, refreshRequest),
  );

  return refreshRequest;
}

async function performRefresh(refreshPath: string, refreshToken: string): Promise<RefreshAttempt> {
  try {
    const response = await fetch(new URL(refreshPath, getApiUrlOrThrow()), {
      method: "POST",
      // The deduplicated refresh is context-neutral. Each caller validates the rotated session below.
      headers: {
        "Content-Type": "application/json",
        ...(refreshPath === "/api/v1/admin/auth/refresh"
          ? { [INSTITUTIONAL_HOST_HEADER]: new URL(process.env.PLATFORM_PUBLIC_URL || "http://admin.localhost:3000").host }
          : {}),
      },
      cache: "no-store",
      body: JSON.stringify({ refreshToken }),
      signal: AbortSignal.timeout(AUTH_PROXY_REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return { status: response.status };
    }

    const payload = (await response.json()) as { tokens?: Partial<RefreshedTokens> };

    const tokens = payload.tokens;

    if (tokens?.accessToken && tokens.refreshToken) {
      return {
        status: response.status,
        tokens: { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken },
      };
    }

    return { status: response.status };
  } catch {
    return {};
  }
}

function removeInFlightRefresh(requestKey: string, refreshRequest: Promise<RefreshAttempt>): void {
  if (inFlightRefreshes.get(requestKey) === refreshRequest) {
    inFlightRefreshes.delete(requestKey);
  }
}

function createUnauthenticatedResponse(request: NextRequest, policy: AuthProxyPolicy, refreshStatus?: number): NextResponse {
  const contextForbidden = refreshStatus === 403;

  const refreshUnavailable = request.cookies.has(policy.refreshTokenCookie) && refreshStatus !== 401;

  const authenticationStatus = refreshUnavailable ? 503 : 401;

  const response = request.nextUrl.pathname.startsWith("/api/")
    ? NextResponse.json(
        {
          message: refreshUnavailable ? COMMON_ERROR_MESSAGES.SESSION_UNAVAILABLE : COMMON_ERROR_MESSAGES.SESSION_REQUIRED,
        },
        {
          status: contextForbidden ? 403 : authenticationStatus,
          headers: { "cache-control": "private, no-store" },
        },
      )
    : NextResponse.redirect(policy.getLoginRedirect(request));

  if (refreshStatus === 401) {
    policy.clearCookies(response);
  }

  return response;
}

function createRefreshedSessionResponse(request: NextRequest, policy: AuthProxyPolicy, tokens: RefreshedTokens, rewriteUrl?: URL): NextResponse {
  request.cookies.set(policy.accessTokenCookie, tokens.accessToken);
  request.cookies.set(policy.refreshTokenCookie, tokens.refreshToken);

  const response = nextWithRequestHeaders(request, rewriteUrl);

  policy.setRefreshedCookies(response, tokens);

  return response;
}

function nextWithRequestHeaders(request: NextRequest, rewriteUrl?: URL): NextResponse {
  const init = { request: { headers: new Headers(request.headers) } };

  return rewriteUrl ? NextResponse.rewrite(rewriteUrl, init) : NextResponse.next(init);
}

function createProxyBackendHeaders(request: NextRequest, initial: HeadersInit): Headers {
  const headers = new Headers(initial);

  // proxy() has stripped and rebuilt this internal header from the configured frontend Host.
  const host = request.headers.get(INSTITUTIONAL_HOST_HEADER);

  if (host) {
    headers.set(INSTITUTIONAL_HOST_HEADER, host);
  }

  return headers;
}

async function validateRefreshedSession(attempt: RefreshAttempt, request: NextRequest, policy: AuthProxyPolicy): Promise<RefreshAttempt> {
  if (!attempt.tokens) {
    return attempt;
  }

  try {
    const response = await fetch(new URL(policy.currentUserPath, getApiUrlOrThrow()), {
      headers: createProxyBackendHeaders(request, {
        Authorization: `Bearer ${attempt.tokens.accessToken}`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(AUTH_PROXY_REQUEST_TIMEOUT_MS),
    });

    // Only a definitive refresh 401 may clear cookies. A context/session check cannot do so.
    return response.ok ? attempt : { status: response.status === 403 ? 403 : 503 };
  } catch {
    return { status: 503 };
  }
}
