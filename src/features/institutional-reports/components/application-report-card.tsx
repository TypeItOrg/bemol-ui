import type { ReactElement } from "react";

import { ReportLinkCard } from "@features/institutional-reports/components/report-link-card";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";

export function ApplicationReportCard({ href = getReportHref({ report: "applications" }) }: { href?: string }): ReactElement {
  return <ReportLinkCard report="applications" description="Solicitudes del ciclo y sus espacios asociados." href={href} />;
}
