import { isValidUuid } from "@common/utils/uuid.util";

import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";

export const APPLICATION_REPORT_FILTERS = ["academicYearId", "trainingPathId", "levelId", "applicationStatus", "asOf"] as const;
export const APPLICATION_STATUS_LABELS = {
  SUBMITTED: "Enviada",
  PROVISIONALLY_APPROVED: "Aprobada provisoriamente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
} as const;

export function applicationReportFilters(academicYearId: string, params: ReportSearchParams) {
  return {
    academicYearId,
    trainingPathId: isValidUuid(params.trainingPathId) ? params.trainingPathId : undefined,
    levelId: isValidUuid(params.levelId) ? params.levelId : undefined,
    applicationStatus: Object.keys(APPLICATION_STATUS_LABELS).find((status) => status === params.applicationStatus),
  };
}

export function applicationReportQuery(filters: Record<string, string | undefined>): URLSearchParams {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      query.set(key, value);
    }
  }

  return query;
}
