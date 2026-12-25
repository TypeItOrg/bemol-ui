import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";

const optionKeys = ["kind", "studentId", "trainingPathId", "studyPlanId", "levelId"] as const;

const privateHeaders = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getInstitutionalUser();

    if (!user) {
      return Response.json({ message: "Iniciá sesión para consultar la trayectoria." }, { status: 401, headers: privateHeaders });
    }

    if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.REPORT_STUDENT_HISTORY_READ)) {
      return Response.json({ message: "No tenés permisos para consultar la trayectoria." }, { status: 403, headers: privateHeaders });
    }

    const params = new URL(request.url).searchParams;

    const resource = params.has("kind") ? "options" : "students";

    const keys = resource === "options" ? ["page", "size", "search", ...optionKeys] : ["page", "size", "search"];

    const query = new URLSearchParams();

    for (const key of keys) {
      const value = params.get(key);

      if (value) {
        query.set(key, key === "search" ? value.slice(0, 100) : value);
      }
    }

    const response = await institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/academic-reports/student-history/${resource}?${query}`, {
      signal: request.signal,
    });

    const headers = new Headers(privateHeaders);

    const contentType = response.headers.get("content-type");

    if (contentType) {
      headers.set("content-type", contentType);
    }

    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json({ message: "No se pudo consultar la trayectoria." }, { status: 503, headers: privateHeaders });
  }
}
