import type { SpaceAcademicResultStudent } from "@features/institutional-reports/types/space-academic-result-student.types";

export type SpaceAcademicResultDetail = {
  studyPlanSpaceId: string;
  academicSpaceName: string;
  trainingPathId: string;
  trainingPathName: string;
  studyPlanId: string;
  studyPlanName: string;
  studyPlanVersion: number;
  academicLevelId: string | null;
  academicLevelName: string | null;
  approvedCount: number;
  regularizedCount: number;
  students: SpaceAcademicResultStudent[];
};
