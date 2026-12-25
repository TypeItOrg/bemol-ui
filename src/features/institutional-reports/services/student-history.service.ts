import "server-only";

import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import {
  historyOptionFilters,
  historyQuery,
  type HistoryFilters,
  type HistoryOption,
  type HistoryOptionKey,
  type StudentHistory,
} from "@features/institutional-reports/utils/student-history.util";

async function fetchHistory<T>(institutionId: string, resource: "" | "/options", filters: Record<string, string | undefined>): Promise<T> {
  const response = await institutionalApiFetch(
    `/api/v1/institutions/${institutionId}/academic-reports/student-history${resource}?${historyQuery(filters)}`,
  );

  return parseHttpResponse<T>(response, "No se pudo cargar la trayectoria académica.");
}

export function fetchStudentHistory(institutionId: string, filters: HistoryFilters, page: number, size: number) {
  return fetchHistory<StudentHistory>(institutionId, "", { ...filters, page: String(page), size: String(size) });
}

export async function fetchHistoryOption(institutionId: string, filters: HistoryFilters, key: HistoryOptionKey) {
  const optionId = filters[key];

  if (!optionId) {
    return undefined;
  }

  const data = await fetchHistory<PaginatedResponse<HistoryOption>>(institutionId, "/options", {
    ...historyOptionFilters(filters, key),
    optionId,
    size: "1",
  });

  return data.items[0]?.name;
}
