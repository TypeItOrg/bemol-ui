"use client";

import { useQuery } from "@tanstack/react-query";

import { getErrorMessage } from "@common/utils/error-message.util";

import { fetchCourseEnrollmentEligibility } from "@features/course-enrollments/services/course-enrollment-eligibility-client.service";

export function useCourseEnrollmentEligibility({ studentId, courseId, enabled = true }: { studentId?: string; courseId: string; enabled?: boolean }) {
  const ready = enabled && Boolean(studentId) && Boolean(courseId);

  const query = useQuery({
    queryKey: ["course-enrollment-eligibility", studentId, courseId],
    enabled: ready,
    queryFn: ({ signal }) => fetchCourseEnrollmentEligibility(studentId ?? "", courseId, signal),
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  const error = getErrorMessage(query.error);

  return {
    eligibility: query.data,
    error,
    loading: ready && query.isPending && !error,
  };
}
