export type InstrumentReportClass = {
  id: string;
  courseId: string;
  academicSpaceName: string;
  courseClassLabel: string;
  studyPlanName: string;
  studyPlanVersion: number;
  trainingPathName: string;
  format: "GRUPAL" | "INDIVIDUAL";
  teachers: string[];
  studentCount: number;
  availability: "AVAILABLE" | "FULL" | "CLOSED" | "NO_SCHEDULE";
  days: {
    dayOfWeek: string;
    capacity: number | null;
    occupied: number;
    remaining: number | null;
    schedules: {
      id: string;
      startTime: string;
      endTime: string;
      slots: {
        id: string;
        startTime: string;
        endTime: string;
        occupied: boolean;
        available: boolean;
      }[];
    }[];
  }[];
};
