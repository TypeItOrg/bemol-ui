import type { ReactElement } from "react";

import { AcademicReportCard } from "@features/institutional-reports/components/academic-report-card";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";

export function StudentHistoryCard(): ReactElement {
  return (
    <AcademicReportCard
      title={REPORT_PAGES["student-history"].title}
      description="Logros por estudiante a lo largo de todos los ciclos lectivos."
      href={getReportHref({ report: "student-history" })}
    />
  );
}
