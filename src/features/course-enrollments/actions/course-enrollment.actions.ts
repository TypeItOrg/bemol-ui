"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { INVALID_ACTION_ARGUMENTS, isValidUuid } from "@common/utils/action-argument.util";
import { getResponseErrorActionState } from "@common/utils/action-state.util";
import { getSafeReturnTo } from "@common/utils/return-to.util";

import { ACADEMIC_ENROLLMENT_STATUS } from "@features/course-enrollments/types/academic-enrollment-status.types";
import { type CourseEnrollmentActionResult } from "@features/course-enrollments/types/course-enrollment-action-result.types";
import { buildAssignmentBody } from "@features/course-enrollments/utils/course-enrollment-assignment-body.util";
import { revalidateCourseEnrollmentViews } from "@features/course-enrollments/utils/revalidate-course-enrollment-views.util";
import { ENROLLMENT_MESSAGES } from "@features/enrollment-applications/constants/enrollment-messages.constants";
import { canUsePrerequisiteOverride, parsePrerequisiteDecision } from "@features/enrollment-applications/utils/prerequisite-override.util";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

const allowedAcademicStatuses = new Set<string>([
  ACADEMIC_ENROLLMENT_STATUS.REGULARIZED,
  ACADEMIC_ENROLLMENT_STATUS.PROMOTED,
  ACADEMIC_ENROLLMENT_STATUS.PASSED,
  ACADEMIC_ENROLLMENT_STATUS.FAILED,
]);

export async function createManualCourseEnrollmentAction(formData: FormData): Promise<CourseEnrollmentActionResult> {
  return createManualEnrollment(formData);
}

export async function createManualEnrollmentWithOverrideAction(
  formData: FormData,
  requestId: string,
  prerequisiteIds: string[],
  reason: string,
): Promise<CourseEnrollmentActionResult> {
  const decision = parsePrerequisiteDecision(requestId, prerequisiteIds, reason);

  if (!decision) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  return createManualEnrollment(formData, decision);
}

async function createManualEnrollment(
  formData: FormData,
  decision?: NonNullable<ReturnType<typeof parsePrerequisiteDecision>>,
): Promise<CourseEnrollmentActionResult> {
  const rawReturnTo = formData.get("returnTo");

  if (rawReturnTo !== null && typeof rawReturnTo !== "string") {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const returnTo = getSafeReturnTo(rawReturnTo ?? undefined, "/course-enrollments");

  const studentId = formData.get("studentId");

  const courseId = formData.get("courseId");

  const assignmentBody = buildAssignmentBody(formData);

  if (typeof studentId !== "string" || typeof courseId !== "string" || !isValidUuid(studentId) || !isValidUuid(courseId) || !assignmentBody) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  if (decision && !canUsePrerequisiteOverride(user)) {
    return { error: ENROLLMENT_MESSAGES.PREREQUISITE_OVERRIDE_DENIED };
  }

  const enrollment = { studentId, courseId, ...assignmentBody };

  const path = `/api/v1/institutions/${user.institutionId}/course-enrollments`;

  const response = institutionalApiFetch(decision ? `${path}/prerequisite-overrides` : path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(decision ? { enrollment, decision } : enrollment),
  });

  const failure = await getResponseErrorActionState(response, [], "No se pudo registrar la inscripción manual.");

  if (failure) {
    return { error: failure.error };
  }

  revalidateCourseEnrollmentViews();

  if (decision) {
    return {};
  }

  redirect(returnTo);
}

export async function enrollApplicationCourseAction(
  applicationId: string,
  applicationCourseId: string,
  expectedVersion: number,
  formData: FormData,
): Promise<CourseEnrollmentActionResult> {
  const assignmentBody = buildAssignmentBody(formData);

  if (
    !isValidUuid(applicationId) ||
    !isValidUuid(applicationCourseId) ||
    !Number.isInteger(expectedVersion) ||
    expectedVersion < 0 ||
    !assignmentBody
  ) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  const response = institutionalApiFetch(
    `/api/v1/institutions/${user.institutionId}/enrollment-applications/${applicationId}/courses/${applicationCourseId}/enroll`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...assignmentBody, expectedVersion }),
    },
  );

  const failure = await getResponseErrorActionState(response, [], "No se pudo inscribir la solicitud de cursada.");

  if (failure) {
    return { error: failure.error };
  }

  revalidatePath(`/enrollment-applications/${applicationId}`);
  revalidateCourseEnrollmentViews();

  return {};
}

export async function rejectApplicationCourseAction(
  applicationId: string,
  applicationCourseId: string,
  expectedVersion: number,
  reason: string,
): Promise<CourseEnrollmentActionResult> {
  if (
    !isValidUuid(applicationId) ||
    !isValidUuid(applicationCourseId) ||
    !Number.isInteger(expectedVersion) ||
    expectedVersion < 0 ||
    typeof reason !== "string" ||
    !reason.trim()
  ) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  const response = institutionalApiFetch(
    `/api/v1/institutions/${user.institutionId}/enrollment-applications/${applicationId}/courses/${applicationCourseId}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, expectedVersion }),
    },
  );

  const failure = await getResponseErrorActionState(response, [], "No se pudo rechazar la solicitud de cursada.");

  if (failure) {
    return { error: failure.error };
  }

  revalidatePath(`/enrollment-applications/${applicationId}`);

  return {};
}

export async function withdrawCourseEnrollmentAction(
  enrollmentId: string,
  type: "VOLUNTARY" | "ADMINISTRATIVE",
  reason: string,
  expectedVersion?: number,
): Promise<CourseEnrollmentActionResult> {
  if (
    !isValidUuid(enrollmentId) ||
    (type !== "VOLUNTARY" && type !== "ADMINISTRATIVE") ||
    typeof reason !== "string" ||
    !reason.trim() ||
    (expectedVersion !== undefined && (!Number.isInteger(expectedVersion) || expectedVersion < 0))
  ) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  const response = institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/course-enrollments/${enrollmentId}/withdraw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, reason, expectedVersion }),
  });

  const failure = await getResponseErrorActionState(response, [], "No se pudo registrar la baja.");

  if (failure) {
    return { error: failure.error };
  }

  revalidateCourseEnrollmentViews();

  return {};
}

export async function updateCourseAcademicStatusAction(
  enrollmentId: string,
  status: string,
  reason: string,
  expectedVersion?: number,
  teacherClassId?: string,
): Promise<CourseEnrollmentActionResult> {
  if (
    !isValidUuid(enrollmentId) ||
    (teacherClassId !== undefined && !isValidUuid(teacherClassId)) ||
    typeof reason !== "string" ||
    !reason.trim() ||
    !allowedAcademicStatuses.has(status) ||
    (expectedVersion !== undefined && (!Number.isInteger(expectedVersion) || expectedVersion < 0))
  ) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const user = await requireInstitutionalUser();

  const path = teacherClassId
    ? `/api/v1/institutions/${user.institutionId}/teacher/classes/${teacherClassId}/enrollments/${enrollmentId}/academic-status`
    : `/api/v1/institutions/${user.institutionId}/course-enrollments/${enrollmentId}/academic-status`;

  const response = institutionalApiFetch(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, reason, expectedVersion }),
  });

  const failure = await getResponseErrorActionState(response, [], "No se pudo actualizar el resultado.");

  if (failure) {
    return { error: failure.error };
  }

  revalidateCourseEnrollmentViews();

  return {};
}
