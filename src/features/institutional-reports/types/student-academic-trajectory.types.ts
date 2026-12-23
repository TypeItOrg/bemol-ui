import type { StudentAcademicTrajectoryItem } from "@features/institutional-reports/types/student-academic-trajectory-item.types";

export type StudentAcademicTrajectory = {
  studentId: string;
  studentName: string;
  documentNumber: string;
  fileNumber: string | null;
  totalCount: number;
  regularizedCount: number;
  passedCount: number;
  promotedCount: number;
  items: StudentAcademicTrajectoryItem[];
};
