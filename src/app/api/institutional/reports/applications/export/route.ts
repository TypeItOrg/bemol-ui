import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { proxyAcademicReportExport } from "@features/institutional-reports/services/proxy-academic-report-export.service";
import { APPLICATION_REPORT_FILTERS } from "@features/institutional-reports/utils/application-report-query.util";

export function GET(request: Request): Promise<Response> {
  return proxyAcademicReportExport(request, "applications", INSTITUTIONAL_PERMISSION.REPORT_APPLICATIONS_READ, APPLICATION_REPORT_FILTERS);
}
