import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { proxyAcademicReportExport } from "@features/institutional-reports/services/proxy-academic-report-export.service";
import { HISTORY_FILTER_KEYS } from "@features/institutional-reports/utils/student-history.util";

export function GET(request: Request): Promise<Response> {
  return proxyAcademicReportExport(request, "student-history", INSTITUTIONAL_PERMISSION.REPORT_STUDENT_HISTORY_READ, HISTORY_FILTER_KEYS);
}
