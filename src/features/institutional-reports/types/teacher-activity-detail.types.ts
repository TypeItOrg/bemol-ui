import type { TeacherActivityClass } from "@features/institutional-reports/types/teacher-activity-class.types";

export type TeacherActivityDetail = {
  teacherId: string;
  teacherName: string;
  documentNumber: string;
  academicYear: number;
  classCount: number;
  courseCount: number;
  uniqueStudentCount: number;
  classes: TeacherActivityClass[];
};
