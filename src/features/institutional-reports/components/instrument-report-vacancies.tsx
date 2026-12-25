import type { ReactElement } from "react";

import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

export function InstrumentReportVacancies({ days }: Pick<InstrumentReportClass, "days">): ReactElement {
  if (!days.length) {
    return <span className="text-muted-foreground">Sin cupos vacantes</span>;
  }

  return (
    <ul className="text-muted-foreground space-y-1 text-xs tabular-nums">
      {days.map((day) => (
        <li key={day.dayOfWeek}>
          {day.capacity === null ? "Cupo indefinido" : `${reportNumberFormatter.format(day.capacity)} cupos`}
          {" · "}
          {reportNumberFormatter.format(day.occupied)} ocupados
          {day.remaining !== null ? ` · ${reportNumberFormatter.format(day.remaining)} restantes` : null}
        </li>
      ))}
    </ul>
  );
}
