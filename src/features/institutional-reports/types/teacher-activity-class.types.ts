import type { TeacherActivitySchedule } from "@features/institutional-reports/types/teacher-activity-schedule.types";
import type { TeacherActivityStudent } from "@features/institutional-reports/types/teacher-activity-student.types";

export type TeacherActivityClass = {
  courseClassId: string;
  courseId: string;
  classLabel: string;
  academicSpaceName: string;
  trainingPathId: string;
  trainingPathName: string;
  studyPlanName: string;
  studyPlanVersion: number;
  academicLevelName: string | null;
  instrumentName: string | null;
  academicYear: number;
  sharedTeacherNames: string[];
  schedules: TeacherActivitySchedule[];
  studentCount: number;
  students: TeacherActivityStudent[];
};
