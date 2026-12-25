"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchApplicationPrerequisites } from "@features/enrollment-applications/services/prerequisite-override-client.service";

export function useApplicationPrerequisites(institutionId: string | undefined, applicationId: string, courseId: string, enabled = true) {
  return useQuery({
    queryKey: ["application-prerequisites", institutionId, applicationId, courseId],
    queryFn: ({ signal }) => fetchApplicationPrerequisites(applicationId, courseId, signal),
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}
