import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import type { AcademicReportCount } from "@features/institutional-reports/types/academic-report-count.types";

export type InstitutionalAcademicReport = {
  cycle: AcademicCycleActivity;
  history: AcademicCycleActivity[];
  teachers: AcademicReportCount[];
  approvedSpaces: AcademicReportCount[];
};
