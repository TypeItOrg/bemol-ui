import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";
import { isValidUuid } from "@common/utils/uuid.util";

import {
  applicationPrerequisitePath,
  canUsePrerequisiteOverride,
  OVERRIDE_LOAD_ERROR,
} from "@features/enrollment-applications/utils/prerequisite-override.util";
import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

const responseHeaders = { "cache-control": "private, no-store" };

export async function GET(request: Request): Promise<Response> {
  const user = await getInstitutionalUser();

  if (!user || !canUsePrerequisiteOverride(user)) {
    return Response.json(
      { message: "No tenés permisos para consultar estas correlatividades." },
      {
        status: user ? 403 : 401,
        headers: responseHeaders,
      },
    );
  }

  const params = new URL(request.url).searchParams;

  const applicationId = params.get("applicationId");

  const studentId = params.get("studentId");

  const courseId = params.get("courseId");

  const base = `/api/v1/institutions/${user.institutionId}`;

  let path: string;

  if (isValidUuid(applicationId) && studentId === null) {
    if (courseId !== null) {
      if (!isValidUuid(courseId)) {
        return Response.json({ message: "El curso no es válido." }, { status: 400, headers: responseHeaders });
      }

      path = applicationPrerequisitePath(user.institutionId, applicationId, courseId);
    } else {
      const query = new URLSearchParams();

      for (const key of ["page", "size", "search"]) {
        const value = params.get(key);

        if (value) {
          query.set(key, value.slice(0, 100));
        }
      }

      path = `${base}/enrollment-applications/${applicationId}/prerequisite-override-courses?${query}`;
    }
  } else if (applicationId === null && isValidUuid(studentId) && isValidUuid(courseId)) {
    path = `${base}/course-enrollments/prerequisite-eligibility?${new URLSearchParams({ studentId, courseId })}`;
  } else {
    return Response.json({ message: "La consulta no es válida." }, { status: 400, headers: responseHeaders });
  }

  try {
    return await createPassthroughResponse(await institutionalApiFetch(path, { signal: request.signal }));
  } catch {
    return Response.json({ message: OVERRIDE_LOAD_ERROR }, { status: 503, headers: responseHeaders });
  }
}
