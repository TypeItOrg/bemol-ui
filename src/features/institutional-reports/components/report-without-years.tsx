import type { ReactElement } from "react";

import { CalendarRangeIcon } from "lucide-react";

import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";

export function ReportWithoutYears(): ReactElement {
  return (
    <ReportEmptyState
      icon={<CalendarRangeIcon className="size-5" aria-hidden="true" />}
      title="No hay ciclos lectivos"
      description="Los reportes van a estar disponibles cuando se registre un ciclo."
    />
  );
}
