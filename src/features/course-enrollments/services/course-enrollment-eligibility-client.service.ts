import { COMMON_ERROR_MESSAGES } from "@common/constants/error-messages.constants";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { COURSE_ENROLLMENT_MESSAGES, COURSE_ENROLLMENT_OPTIONS_TIMEOUT_MS } from "@features/course-enrollments/constants/course-enrollment.constants";
import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";

export async function fetchCourseEnrollmentEligibility(studentId: string, courseId: string, signal?: AbortSignal): Promise<AcademicEligibility> {
  try {
    const params = new URLSearchParams({ studentId, courseId });

    const response = await fetch(`/api/institutional/course-enrollments/eligibility?${params}`, {
      cache: "no-store",
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(COURSE_ENROLLMENT_OPTIONS_TIMEOUT_MS)])
        : AbortSignal.timeout(COURSE_ENROLLMENT_OPTIONS_TIMEOUT_MS),
    });

    if (response.redirected || response.status === 401) {
      throw new Error(COMMON_ERROR_MESSAGES.SESSION_REQUIRED);
    }

    const eligibility = await parseHttpResponse<AcademicEligibility | null>(response, COURSE_ENROLLMENT_MESSAGES.ELIGIBILITY_FAILED);

    if (!eligibility || typeof eligibility.eligible !== "boolean" || !Array.isArray(eligibility.requirements)) {
      throw new Error(COURSE_ENROLLMENT_MESSAGES.ELIGIBILITY_FAILED);
    }

    return eligibility;
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(COURSE_ENROLLMENT_MESSAGES.ELIGIBILITY_TIMEOUT);
    }

    throw error;
  }
}
