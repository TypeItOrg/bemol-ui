import type { ReactElement } from "react";

import { CalendarRangeIcon } from "lucide-react";

import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";

export function ReportUnavailable({ description }: { description: string }): ReactElement {
  return (
    <ReportEmptyState icon={<CalendarRangeIcon className="size-5" aria-hidden="true" />} title="Reporte no disponible" description={description} />
  );
}
