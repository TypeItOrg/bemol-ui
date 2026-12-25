import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { proxyAcademicReportExport } from "@features/institutional-reports/services/proxy-academic-report-export.service";

const forwardedFilters = ["view", "academicYearId", "trainingPathId", "instrumentId", "search", "classId", "status", "academicStatus"] as const;

export function GET(request: Request): Promise<Response> {
  return proxyAcademicReportExport(request, "instruments", INSTITUTIONAL_PERMISSION.REPORT_INSTRUMENTS_READ, forwardedFilters);
}
