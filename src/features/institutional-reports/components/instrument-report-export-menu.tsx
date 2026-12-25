import type { ReactElement } from "react";

import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import type { InstrumentExportFilters } from "@features/institutional-reports/types/instrument-export-filters.types";

export function InstrumentReportExportMenu({ filters, institutionId }: { filters: InstrumentExportFilters; institutionId: string }): ReactElement {
  const query = new URLSearchParams();

  for (const [name, value] of Object.entries(filters)) {
    if (value) {
      query.set(name, value);
    }
  }

  return <ReportExportMenu institutionId={institutionId} href={`/api/institutional/reports/instruments/export?${query}`} />;
}
