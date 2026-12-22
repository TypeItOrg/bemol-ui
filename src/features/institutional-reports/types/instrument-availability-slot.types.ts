export type InstrumentAvailabilitySlot = {
  dayOfWeek: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY";
  startTime: string;
  endTime: string;
  occupied: boolean;
  occupiedCount: number;
  capacity: number | null;
  remainingCapacity: number | null;
  studentName: string | null;
};
