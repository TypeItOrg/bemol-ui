import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { InstrumentReportMetric } from "@features/institutional-reports/types/instrument-report-metric.types";

export const reportNumberFormatter = new Intl.NumberFormat("es-AR");

export function normalizeReportSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function getInstrumentStudentCount(instrument: InstrumentEnrollmentCount, metric: InstrumentReportMetric): number {
  return metric === "active" ? instrument.enrolledStudents : instrument.totalStudents;
}

export function getInstrumentStudentLabel(count: number, metric: InstrumentReportMetric): string {
  return `${count === 1 ? "estudiante" : "estudiantes"} ${metric === "active" ? "en curso" : "en el ciclo"}`;
}

export function getInstrumentReportHref(academicYearId: string, metric: InstrumentReportMetric, search: string, instrumentId?: string): string {
  const params = new URLSearchParams({ academicYearId, report: "instruments", metric });

  if (search) {
    params.set("search", search);
  }

  if (instrumentId) {
    params.set("instrumentId", instrumentId);
  }

  return `/reports?${params}`;
}
