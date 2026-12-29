import type { ReactElement } from "react";

import { ReportLinkCard } from "@features/institutional-reports/components/report-link-card";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";

export function StudentHistoryCard(): ReactElement {
  return (
    <ReportLinkCard
      report="student-history"
      description="Logros de cada estudiante en todos los ciclos."
      href={getReportHref({ report: "student-history" })}
    />
  );
}
