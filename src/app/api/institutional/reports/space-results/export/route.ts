import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { proxyAcademicReportExport } from "@features/institutional-reports/services/proxy-academic-report-export.service";
import { SPACE_RESULT_FILTERS } from "@features/institutional-reports/utils/space-result-query.util";

export function GET(request: Request): Promise<Response> {
  return proxyAcademicReportExport(request, "space-results", INSTITUTIONAL_PERMISSION.REPORT_SPACE_RESULTS_READ, SPACE_RESULT_FILTERS);
}
