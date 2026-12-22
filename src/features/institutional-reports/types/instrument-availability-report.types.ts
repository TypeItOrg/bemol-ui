import type { InstrumentAvailabilitySummary } from "@features/institutional-reports/types/instrument-availability-summary.types";

export type InstrumentAvailabilityReport = {
  academicYear: number;
  instrumentCount: number;
  totalUniqueStudents: number;
  instruments: InstrumentAvailabilitySummary[];
};
