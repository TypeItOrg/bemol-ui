import type { ReactElement } from "react";

import { NavigationCard } from "@common/components/navigation/navigation-card";

import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";

export function ReportLinkCard({ report, description, href }: { report: ReportSection; description: string; href: string }): ReactElement {
  const { title, icon } = REPORT_PAGES[report];

  return (
    <NavigationCard
      className="rounded-none border-x-0 border-t-0 px-5 last:border-b-0 sm:px-6"
      href={href}
      icon={icon}
      title={title}
      description={description}
    />
  );
}
