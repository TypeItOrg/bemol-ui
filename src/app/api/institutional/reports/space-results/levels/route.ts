import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";

const keys = ["academicYearId", "trainingPathId", "studyPlanId", "levelId", "page", "size", "search"] as const;

const privateHeaders = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getInstitutionalUser();

    if (!user) {
      return Response.json({ message: "Iniciá sesión para consultar los niveles." }, { status: 401, headers: privateHeaders });
    }

    if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.REPORT_SPACE_RESULTS_READ)) {
      return Response.json({ message: "No tenés permisos para consultar estos niveles." }, { status: 403, headers: privateHeaders });
    }

    const params = new URL(request.url).searchParams;

    const query = new URLSearchParams();

    for (const key of keys) {
      const value = params.get(key);

      if (value !== null) {
        query.set(key, value);
      }
    }

    const response = await institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/academic-reports/space-results/levels?${query}`, {
      signal: request.signal,
    });

    const headers = new Headers(privateHeaders);

    const type = response.headers.get("content-type");

    if (type) {
      headers.set("content-type", type);
    }

    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json({ message: "No se pudieron consultar los niveles." }, { status: 503, headers: privateHeaders });
  }
}
