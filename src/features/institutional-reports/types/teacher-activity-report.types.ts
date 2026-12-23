import type { TeacherActivitySummary } from "@features/institutional-reports/types/teacher-activity-summary.types";

export type TeacherActivityReport = {
  academicYear: number;
  teacherCount: number;
  totalClasses: number;
  teachers: TeacherActivitySummary[];
};
