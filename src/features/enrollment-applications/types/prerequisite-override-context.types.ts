import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";
import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";

export type PrerequisiteOverrideContext = {
  selectionId: string | null;
  eligibility: AcademicEligibility;
  decisions: PrerequisiteOverride[];
};
