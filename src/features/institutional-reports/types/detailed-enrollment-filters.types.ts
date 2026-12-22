import type { DetailedEnrollmentApplicationStatus } from "@features/institutional-reports/types/detailed-enrollment-application-status.types";

export type DetailedEnrollmentFiltersValue = {
  academicYearId?: string;
  trainingPathId?: string;
  academicLevelId?: string;
  status?: DetailedEnrollmentApplicationStatus;
};
