import type { InstrumentAvailabilityClass } from "@features/institutional-reports/types/instrument-availability-class.types";

export type InstrumentAvailabilityDetail = {
  instrumentId: string;
  instrumentName: string;
  academicYear: number;
  classCount: number;
  courseCount: number;
  uniqueStudentCount: number;
  totalCapacity: number | null;
  occupiedCapacity: number;
  remainingCapacity: number | null;
  classes: InstrumentAvailabilityClass[];
};
