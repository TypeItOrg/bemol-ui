import type { ReactElement } from "react";

import { COURSE_DAY_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import { formatReportCount, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

export function InstrumentReportVacancies({ days }: Pick<InstrumentReportClass, "days">): ReactElement {
  if (!days.length) {
    return <span className="text-muted-foreground">Sin cupos vacantes</span>;
  }

  return (
    <ul className="space-y-2 py-1 tabular-nums">
      {days.map(({ dayOfWeek, capacity, occupied, remaining }) => (
        <li key={dayOfWeek} className="space-y-0.5">
          <div className="font-medium">
            {capacity === null || remaining === null
              ? "Cupo indefinido"
              : `${reportNumberFormatter.format(remaining)} de ${reportNumberFormatter.format(capacity)}`}
          </div>
          <div className="text-muted-foreground text-xs">
            {days.length > 1 ? `${COURSE_DAY_LABELS[dayOfWeek] ?? dayOfWeek} · ` : null}
            {formatReportCount(occupied, "ocupado")}
          </div>
        </li>
      ))}
    </ul>
  );
}
