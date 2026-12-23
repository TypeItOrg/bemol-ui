import "server-only";

import { publicApiFetch } from "@common/services/public-api-fetch.service";
import { createAuthRequestHeaders } from "@common/utils/auth-request-headers.util";

import { CONTACT_ERROR_MESSAGES } from "@features/contact/constants/error-messages.constants";
import { contactRequestSchema } from "@features/contact/schemas/contact-request.schema";

const NO_STORE = { "Cache-Control": "no-store" };

export async function sendContactRequest(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);

  const parsed = contactRequestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ message: CONTACT_ERROR_MESSAGES.INVALID_EMAIL }, { status: 400, headers: NO_STORE });
  }

  try {
    const response = await publicApiFetch("/api/v1/contact", {
      method: "POST",
      headers: createAuthRequestHeaders(request.headers),
      body: JSON.stringify(parsed.data),
    });

    if (response.ok) {
      return new Response(null, { status: 204, headers: NO_STORE });
    }

    if (response.status === 400) {
      return Response.json({ message: CONTACT_ERROR_MESSAGES.INVALID_EMAIL }, { status: 400, headers: NO_STORE });
    }

    if (response.status === 429) {
      return Response.json({ message: CONTACT_ERROR_MESSAGES.LIMIT_REACHED }, { status: 429, headers: NO_STORE });
    }
  } catch {
    // Network failures share the answer of a rejected delivery.
  }

  return Response.json({ message: CONTACT_ERROR_MESSAGES.CONTACT_SERVICE_UNAVAILABLE }, { status: 503, headers: NO_STORE });
}
