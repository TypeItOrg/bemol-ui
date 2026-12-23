import type { ReactElement, ReactNode } from "react";

import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

type AcademicReportListEntry = { id: string; name: string; detail?: string; count: number; icon: ReactNode };

export function AcademicReportList({ label, entries, empty }: { label: string; entries: AcademicReportListEntry[]; empty: string }): ReactElement {
  if (entries.length === 0) {
    return <p className="text-muted-foreground pt-4">{empty}</p>;
  }

  return (
    <ul aria-label={label} className="divide-y">
      {entries.map(({ id, name, detail, count, icon }) => (
        <li key={id} className="flex min-w-0 items-center gap-3 py-2.5 last:pb-0">
          {icon}
          <span className="min-w-0 flex-1 wrap-anywhere">
            {name}
            {detail ? <span className="text-muted-foreground block">{detail}</span> : null}
          </span>
          <span className="font-semibold tabular-nums">{reportNumberFormatter.format(count)}</span>
        </li>
      ))}
    </ul>
  );
}
