export type InstrumentAvailabilitySummary = {
  instrumentId: string;
  instrumentName: string;
  classCount: number;
  courseCount: number;
  uniqueStudentCount: number;
  totalCapacity: number | null;
  occupiedCapacity: number;
  remainingCapacity: number | null;
  trainingPathNames: string[];
};
