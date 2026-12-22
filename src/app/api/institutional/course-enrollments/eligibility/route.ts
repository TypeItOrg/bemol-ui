import type { NextRequest } from "next/server";

import { COMMON_ERROR_MESSAGES } from "@common/constants/error-messages.constants";
import { INVALID_ACTION_ARGUMENTS, isValidUuid } from "@common/utils/action-argument.util";
import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";

import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

export async function GET(request: NextRequest): Promise<Response> {
  const user = await getInstitutionalUser();

  if (!user) {
    return Response.json({ message: COMMON_ERROR_MESSAGES.SESSION_REQUIRED }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }

  const studentId = request.nextUrl.searchParams.get("studentId");

  const courseId = request.nextUrl.searchParams.get("courseId");

  if (!isValidUuid(studentId) || !isValidUuid(courseId)) {
    return Response.json({ message: INVALID_ACTION_ARGUMENTS }, { status: 400, headers: { "cache-control": "private, no-store" } });
  }

  const params = new URLSearchParams({ studentId, courseId });

  const response = await institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/course-enrollments/eligibility?${params}`);

  return createPassthroughResponse(response);
}
