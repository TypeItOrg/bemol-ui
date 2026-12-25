import type { AsyncDropdownFetchPageInput } from "@common/types/async-dropdown-fetch-page-input.types";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";
import { toAsyncDropdownPage } from "@common/utils/to-async-dropdown-page.util";

import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";
import type { EnrollmentCourseOption } from "@features/enrollment-applications/types/enrollment-course-option.types";
import type { PrerequisiteOverrideContext } from "@features/enrollment-applications/types/prerequisite-override-context.types";
import { OVERRIDE_LOAD_ERROR } from "@features/enrollment-applications/utils/prerequisite-override.util";

async function readPrerequisites<T>(query: Record<string, string>, signal: AbortSignal): Promise<T> {
  const response = await fetch(`/api/institutional/prerequisite-overrides?${new URLSearchParams(query)}`, { cache: "no-store", signal });

  return parseHttpResponse<T>(response, OVERRIDE_LOAD_ERROR);
}

export function fetchManualEligibility(studentId: string, courseId: string, signal: AbortSignal) {
  return readPrerequisites<AcademicEligibility>({ studentId, courseId }, signal);
}

export function fetchApplicationPrerequisites(applicationId: string, courseId: string, signal: AbortSignal) {
  return readPrerequisites<PrerequisiteOverrideContext>({ applicationId, courseId }, signal);
}

export async function fetchDraftOverrideCourses(applicationId: string, { page, size, search, signal }: AsyncDropdownFetchPageInput) {
  const data = await readPrerequisites<PaginatedResponse<EnrollmentCourseOption>>(
    {
      applicationId,
      page: String(page),
      size: String(size),
      search,
    },
    signal,
  );

  return toAsyncDropdownPage(data);
}
