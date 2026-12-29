import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const yearLabels = new Set(["Ciclo lectivo", "Ciclo del logro"]);

export function formatReportPdfValue(value: string | number, label: string): string {
  if (typeof value === "number") {
    return yearLabels.has(label) ? String(value) : reportNumberFormatter.format(value);
  }

  // The PDF font has no word joiner, so this differs from keepPlanYear.
  return value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3/$2/$1").replace(/ - (?=\d{4}\b)/g, "\u00a0-\u00a0");
}
