import type { AcademicEnrollmentStatus } from "@features/course-enrollments/types/academic-enrollment-status.types";

export type SpaceAcademicResultStudent = {
  studentId: string;
  studentName: string;
  documentNumber: string;
  fileNumber: string | null;
  academicStatus: AcademicEnrollmentStatus;
  academicYear: number;
  resolvedAt: string | null;
};
