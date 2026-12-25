import type { AcademicEnrollmentStatus } from "@features/course-enrollments/types/academic-enrollment-status.types";
import type { CourseEnrollmentSchedule } from "@features/course-enrollments/types/course-enrollment-schedule.types";
import type { CourseEnrollmentStatus } from "@features/course-enrollments/types/course-enrollment-status.types";

export type InstrumentReportEnrollment = {
  id: string;
  studentName: string;
  academicSpaceName: string;
  courseClassLabel: string;
  academicLevelName: string | null;
  studyPlanName: string;
  studyPlanVersion: number;
  trainingPathName: string;
  status: CourseEnrollmentStatus;
  academicStatus: AcademicEnrollmentStatus;
  schedules: Pick<CourseEnrollmentSchedule, "dayOfWeek" | "startTime" | "endTime" | "releasedAt">[];
};
