export type StudentAcademicTrajectoryItem = {
  studyPlanId: string;
  studyPlanName: string;
  studyPlanVersion: number;
  trainingPathId: string;
  trainingPathName: string;
  studyPlanSpaceId: string;
  academicSpaceName: string;
  academicLevelName: string | null;
  instrumentName: string | null;
  academicStatus: "REGULARIZED" | "PASSED" | "PROMOTED";
  academicYear: number;
  resolvedAt: string | null;
};
