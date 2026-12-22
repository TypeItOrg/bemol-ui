import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";

export type InstitutionalAcademicReport = {
  cycle: AcademicCycleActivity;
  history: AcademicCycleActivity[];
  teachers: TeacherStudentCount[];
  approvedSpaces: ApprovedSpaceCount[];
};
