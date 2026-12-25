"use server";

import { revalidatePath } from "next/cache";

import { INVALID_ACTION_ARGUMENTS, isValidUuid } from "@common/utils/action-argument.util";
import { getResponseErrorActionState } from "@common/utils/action-state.util";

import { ENROLLMENT_MESSAGES } from "@features/enrollment-applications/constants/enrollment-messages.constants";
import {
  applicationPrerequisitePath,
  canUsePrerequisiteOverride,
  OVERRIDE_SAVE_ERROR,
  parsePrerequisiteDecision,
} from "@features/enrollment-applications/utils/prerequisite-override.util";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

export async function authorizePrerequisiteOverrideAction(
  applicationId: string,
  courseId: string,
  requestId: string,
  prerequisiteIds: string[],
  reason: string,
): Promise<{ error?: string }> {
  const decision = parsePrerequisiteDecision(requestId, prerequisiteIds, reason);

  if (!isValidUuid(applicationId) || !isValidUuid(courseId) || !decision) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  if (!canUsePrerequisiteOverride(user)) {
    return { error: ENROLLMENT_MESSAGES.PREREQUISITE_OVERRIDE_DENIED };
  }

  const result = institutionalApiFetch(applicationPrerequisitePath(user.institutionId, applicationId, courseId), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(decision),
  });

  const failure = await getResponseErrorActionState(result, [], OVERRIDE_SAVE_ERROR);

  if (failure) {
    return { error: failure.error };
  }

  revalidatePath(`/enrollment-applications/${applicationId}`);

  return {};
}
