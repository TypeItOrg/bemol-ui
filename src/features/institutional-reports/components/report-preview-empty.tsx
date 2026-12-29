import type { ReactElement } from "react";

import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function ReportPreviewEmpty({
  report,
  available,
  title,
  description,
}: {
  report: ReportSection;
  available: boolean;
  title: string;
  description: string;
}): ReactElement {
  const page = REPORT_PAGES[report];

  return (
    <DashboardEmptyState
      icon={page.icon}
      title={available ? title : "Ciclo no disponible"}
      description={available ? description : `Este ciclo no está disponible en el reporte de ${page.title.toLowerCase()}.`}
    />
  );
}
