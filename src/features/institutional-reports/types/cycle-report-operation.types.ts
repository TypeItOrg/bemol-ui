import type { ReportOperation } from "@features/institutional-reports/types/report-operation.types";

export type CycleReportOperation = Exclude<ReportOperation, "REPORT_STUDENT_HISTORY_READ">;
