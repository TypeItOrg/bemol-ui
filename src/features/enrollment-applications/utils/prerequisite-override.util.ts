import { isValidUuid } from "@common/utils/uuid.util";

import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";
import type { AcademicRequirement } from "@features/enrollment-applications/types/academic-requirement.types";
import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";
import { hasInstitutionalPermission, hasTrainingPathPermission } from "@features/institutional-auth/utils/institutional-permission.util";

export const OVERRIDE_PERMISSION = INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_PREREQUISITE_OVERRIDE;
export const OVERRIDE_REASON_LIMIT = 1000;
export const OVERRIDE_LOAD_ERROR = "No se pudieron consultar las correlatividades.";
export const OVERRIDE_SAVE_ERROR = "No se pudo registrar la excepción de correlatividades.";

export function canUsePrerequisiteOverride(user: InstitutionalUser | null | undefined, trainingPathId?: string, applicantId?: string) {
  if (!user || user.delegated || (applicantId && (user.actorPersonId ?? user.personId) === applicantId)) {
    return false;
  }

  return (
    hasInstitutionalPermission(user, OVERRIDE_PERMISSION) &&
    (trainingPathId === undefined || hasTrainingPathPermission(user, OVERRIDE_PERMISSION, trainingPathId))
  );
}

export function remainingPrerequisites(eligibility: AcademicEligibility, decisions: readonly PrerequisiteOverride[] = []): AcademicRequirement[] {
  const authorized = decisions.flatMap((decision) => decision.requirements);

  return eligibility.requirements.filter(
    (requirement) =>
      !requirement.satisfied &&
      !authorized.some(
        (approved) =>
          approved.prerequisiteId === requirement.prerequisiteId &&
          approved.studyPlanSpaceId === requirement.studyPlanSpaceId &&
          approved.requiredCondition === requirement.requiredCondition,
      ),
  );
}

export function parsePrerequisiteDecision(requestId: unknown, prerequisiteIds: unknown, value: unknown) {
  const reason = typeof value === "string" ? value.trim() : "";

  if (
    !reason ||
    reason.length > OVERRIDE_REASON_LIMIT ||
    !isValidUuid(requestId) ||
    !Array.isArray(prerequisiteIds) ||
    prerequisiteIds.length === 0 ||
    !prerequisiteIds.every(isValidUuid)
  ) {
    return null;
  }

  return { requestId, prerequisiteIds: [...new Set(prerequisiteIds)], reason };
}

export function applicationPrerequisitePath(institutionId: string, applicationId: string, courseId: string): string {
  return `/api/v1/institutions/${institutionId}/enrollment-applications/${applicationId}/courses/${courseId}/prerequisite-overrides`;
}
