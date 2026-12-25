import type { AcademicRequirement } from "@features/enrollment-applications/types/academic-requirement.types";

export type PrerequisiteOverride = {
  id: string;
  requirements: AcademicRequirement[];
  reason: string;
  authorityPersonId: string;
  authorityName: string | null;
  authorizedAt: string;
};
