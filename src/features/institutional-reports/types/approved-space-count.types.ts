export type ApprovedSpaceCount = {
  id: string;
  name: string;
  studyPlanName: string;
  studyPlanVersion: number;
  trainingPathName: string;
  academicLevelName: string | null;
  count: number;
  regularizedCount: number;
};
