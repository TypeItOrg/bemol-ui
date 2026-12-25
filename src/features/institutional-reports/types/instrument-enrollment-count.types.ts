import type { InstrumentIcon } from "@features/academic/types/instrument-icon.types";

export type InstrumentEnrollmentCount = {
  instrumentId: string;
  instrumentName: string;
  instrumentIcon: InstrumentIcon;
  enrolledStudents: number;
  totalStudents: number;
  hasOffer: boolean;
};
