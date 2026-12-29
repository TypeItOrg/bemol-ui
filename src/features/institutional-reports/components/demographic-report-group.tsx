import { useId, type ReactElement } from "react";

import { cn } from "@common/utils/cn.util";

import type { DemographicReport } from "@features/institutional-reports/types/demographic-report.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const percentFormatter = new Intl.NumberFormat("es-AR", { style: "percent", maximumFractionDigits: 0 });

const UNKNOWN_LABEL = "No informado";

export function DemographicReportGroup({ group, total }: { group: DemographicReport["groups"][number]; total: number }): ReactElement {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="bg-background min-w-0 rounded-lg border @2xl:last:odd:col-span-2">
      <h3 id={titleId} className="border-b px-4 py-3 text-sm font-semibold">
        {group.title}
      </h3>
      <ul className="divide-y">
        {group.counts.map(({ label, students }) => {
          const unknown = label === UNKNOWN_LABEL;

          const share = percentFormatter.format(students / total);

          return (
            <li key={label} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-baseline gap-3 text-sm">
                <span className={cn("min-w-0 flex-1 break-words", unknown && "text-muted-foreground")}>{label}</span>
                <span className="font-semibold tabular-nums">
                  {reportNumberFormatter.format(students)}
                  <span className="sr-only"> {students === 1 ? "estudiante" : "estudiantes"}</span>
                </span>
                <span className="text-muted-foreground w-12 text-right tabular-nums">{share}</span>
              </div>
              <div aria-hidden="true" className="bg-muted h-1.5 overflow-hidden rounded-full">
                <div
                  className={cn("h-full rounded-full", unknown ? "bg-muted-foreground/45" : "bg-primary")}
                  style={{ width: `${(students / total) * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
