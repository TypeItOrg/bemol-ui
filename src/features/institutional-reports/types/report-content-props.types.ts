import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";

export type ReportContentProps = {
  institutionId: string;
  searchParams: ReportSearchParams;
};
