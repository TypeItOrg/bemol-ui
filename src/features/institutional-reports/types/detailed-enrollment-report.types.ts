import type { DetailedEnrollmentLevelOption } from "@features/institutional-reports/types/detailed-enrollment-level-option.types";
import type { DetailedEnrollmentRow } from "@features/institutional-reports/types/detailed-enrollment-row.types";

export type DetailedEnrollmentReport = {
  reportDate: string;
  academicYear: number | null;
  totalApplications: number;
  availableLevels: DetailedEnrollmentLevelOption[];
  applications: DetailedEnrollmentRow[];
};
