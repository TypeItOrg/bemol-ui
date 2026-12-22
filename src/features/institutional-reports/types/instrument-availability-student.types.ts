import type { AcademicEnrollmentStatus } from "@features/course-enrollments/types/academic-enrollment-status.types";
import type { CourseEnrollmentStatus } from "@features/course-enrollments/types/course-enrollment-status.types";

export type InstrumentAvailabilityStudent = {
  enrollmentId: string;
  studentId: string;
  studentName: string;
  documentNumber: string;
  fileNumber: string | null;
  status: CourseEnrollmentStatus;
  academicStatus: AcademicEnrollmentStatus;
};
