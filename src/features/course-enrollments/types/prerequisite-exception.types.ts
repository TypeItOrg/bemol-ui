export type PrerequisiteException = {
  id: string;
  prerequisiteId: string;
  requiredStudyPlanSpaceId: string;
  requiredAcademicSpaceName: string;
  requiredCondition: "REGULAR" | "PASSED";
  reason: string;
  authorityName: string;
  authorizedAt: string;
};
