import type { ReactElement } from "react";

import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { PrerequisiteOverrideHistory } from "@features/enrollment-applications/components/prerequisite-override-history";
import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

export async function CourseEnrollmentPrerequisiteHistory({
  institutionId,
  enrollmentId,
}: {
  institutionId: string;
  enrollmentId: string;
}): Promise<ReactElement | null> {
  let decisions: PrerequisiteOverride[];

  try {
    const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/course-enrollments/${enrollmentId}/prerequisite-overrides`);

    decisions = await parseHttpResponse<PrerequisiteOverride[]>(response, "No se pudieron consultar las excepciones.");
  } catch {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        No se pudieron consultar las excepciones de esta cursada.
      </p>
    );
  }

  return <PrerequisiteOverrideHistory decisions={decisions} />;
}
