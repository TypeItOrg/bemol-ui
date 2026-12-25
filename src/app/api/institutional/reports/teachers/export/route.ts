import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { proxyAcademicReportExport } from "@features/institutional-reports/services/proxy-academic-report-export.service";
import { TEACHER_REPORT_FILTERS } from "@features/institutional-reports/utils/teacher-report-query.util";

export function GET(request: Request): Promise<Response> {
  return proxyAcademicReportExport(request, "teachers", INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ, TEACHER_REPORT_FILTERS);
}
