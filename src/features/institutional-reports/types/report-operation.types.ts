import type { REPORT_OPERATIONS } from "@features/institutional-reports/constants/report-access.constants";

export type ReportOperation = (typeof REPORT_OPERATIONS)[keyof typeof REPORT_OPERATIONS];
