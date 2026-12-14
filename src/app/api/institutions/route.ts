import { publicApiFetch } from "@common/services/public-api-fetch.service";
import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";

export async function GET(request: Request): Promise<Response> {
  const response = await publicApiFetch(`/api/v1/institutions${new URL(request.url).search}`, { signal: request.signal }, request.headers);

  return createPassthroughResponse(response);
}
