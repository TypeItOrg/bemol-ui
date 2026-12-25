import type { ReactElement, ReactNode } from "react";

import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

export function ReportListShell({
  academicYearId,
  section,
  children,
}: {
  academicYearId?: string;
  section: ReportSection;
  children: ReactNode;
}): ReactElement {
  const page = REPORT_PAGES[section];

  const backHref = getReportHref({ academicYearId: section === "student-history" ? undefined : academicYearId });

  return (
    <PlatformPageShell
      minViewportHeight
      title={page.title}
      breadcrumb={<InstitutionalBreadcrumb segmentHrefs={{ reports: backHref }} trailingLabel={page.title} />}
      backHref={backHref}
      actions={<PlatformPageIcon icon={page.icon} />}
    >
      {children}
    </PlatformPageShell>
  );
}
