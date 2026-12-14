import "server-only";

import { publicApiFetch } from "@common/services/public-api-fetch.service";
import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";

import { LOCATION_ERROR_MESSAGES } from "@features/locations/constants/error-messages.constants";

export async function proxyLocationGet(request: Request, backendPath: string): Promise<Response> {
  try {
    const response = await publicApiFetch(`${backendPath}${new URL(request.url).search}`, { signal: request.signal });

    return createPassthroughResponse(response);
  } catch {
    return Response.json({ message: LOCATION_ERROR_MESSAGES.LOCATION_SERVICE_UNAVAILABLE }, { status: 503 });
  }
}
