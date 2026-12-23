import type { InstrumentAvailabilitySlot } from "@features/institutional-reports/types/instrument-availability-slot.types";
import type { InstrumentAvailabilityStudent } from "@features/institutional-reports/types/instrument-availability-student.types";

export type InstrumentAvailabilityClass = {
  courseClassId: string;
  courseId: string;
  classLabel: string;
  academicSpaceName: string;
  format: "INDIVIDUAL" | "GRUPAL";
  trainingPathId: string;
  trainingPathName: string;
  studyPlanName: string;
  studyPlanVersion: number;
  academicLevelName: string | null;
  teacherNames: string[];
  totalCapacity: number | null;
  occupiedCapacity: number;
  remainingCapacity: number | null;
  slots: InstrumentAvailabilitySlot[];
  studentCount: number;
  students: InstrumentAvailabilityStudent[];
};
