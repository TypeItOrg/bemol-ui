import type { ReactElement } from "react";

import { AcademicReportCard } from "@features/institutional-reports/components/academic-report-card";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";

export function ApplicationReportCard({ href = getReportHref({ report: "applications" }) }: { href?: string }): ReactElement {
  return <AcademicReportCard title="Inscripciones detalladas" description="Datos de las solicitudes y sus espacios asociados." href={href} />;
}
