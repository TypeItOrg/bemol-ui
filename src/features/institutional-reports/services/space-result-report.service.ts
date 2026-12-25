import "server-only";

import type { PaginatedResponse } from "@common/types/paginated-response.types";
import type { PaginationQuery } from "@common/types/pagination-query.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { SpaceResultRoster } from "@features/institutional-reports/types/space-result-roster.types";
import { getSpaceResultQuery } from "@features/institutional-reports/utils/space-result-query.util";

export async function fetchSpaceResultReport<T>(
  institutionId: string,
  resource: "" | "/roster" | "/levels",
  filters: Record<string, string | undefined>,
): Promise<T> {
  const response = await institutionalApiFetch(
    `/api/v1/institutions/${institutionId}/academic-reports/space-results${resource}?${getSpaceResultQuery(filters)}`,
  );

  return parseHttpResponse<T>(response, "No se pudo cargar el reporte de resultados.");
}

export function fetchSpaceResultSummary(institutionId: string, filters: Record<string, string | undefined>, pagination: PaginationQuery) {
  return fetchSpaceResultReport<PaginatedResponse<ApprovedSpaceCount>>(institutionId, "", {
    ...filters,
    page: String(pagination.page),
    size: String(pagination.size),
    search: pagination.search?.slice(0, 100),
  });
}

export function fetchSpaceResultRoster(institutionId: string, filters: Record<string, string | undefined>, pagination: PaginationQuery) {
  return fetchSpaceResultReport<SpaceResultRoster>(institutionId, "/roster", {
    ...filters,
    page: String(pagination.page),
    size: String(pagination.size),
  });
}
