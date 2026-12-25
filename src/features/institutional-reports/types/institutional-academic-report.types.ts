import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";

export type InstitutionalAcademicReport = {
  sections: ("OVERVIEW" | "INSTRUMENTS" | "TEACHERS" | "APPROVALS")[];
  cycle: AcademicCycleActivity | null;
  history: AcademicCycleActivity[] | null;
  teachers: TeacherStudentCount[] | null;
  approvedSpaces: ApprovedSpaceCount[] | null;
  instruments: InstrumentEnrollmentCount[] | null;
};
