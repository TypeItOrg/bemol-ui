import type { ReactElement } from "react";

import { CalendarRangeIcon } from "lucide-react";

import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function ReportWithoutYears(): ReactElement {
  return (
    <DashboardEmptyState
      icon={CalendarRangeIcon}
      title="No hay ciclos lectivos"
      description="Los reportes van a estar disponibles cuando se registre un ciclo."
    />
  );
}
