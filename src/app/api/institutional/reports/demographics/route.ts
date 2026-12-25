import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { DEMOGRAPHIC_REPORT_FILTERS } from "@features/institutional-reports/utils/demographic-report-query.util";

const noCache = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;

  const format = query.get("format");

  const levels = query.get("options") === "levels" && format === null;

  if (!levels && format !== "pdf" && format !== "xlsx") {
    return Response.json({ message: "La consulta no es válida." }, { status: 400, headers: noCache });
  }

  try {
    const user = await getInstitutionalUser();

    if (!user) {
      return Response.json({ message: "Iniciá sesión para consultar este reporte." }, { status: 401, headers: noCache });
    }

    if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.REPORT_DEMOGRAPHICS_READ)) {
      return Response.json({ message: "No tenés permisos para consultar este reporte." }, { status: 403, headers: noCache });
    }

    const keys = levels ? ["academicYearId", "trainingPathId", "id", "page", "size", "search"] : DEMOGRAPHIC_REPORT_FILTERS;

    const outgoing = new URLSearchParams();

    for (const key of keys) {
      const value = query.get(key);

      if (value !== null) {
        outgoing.set(key, value);
      }
    }

    const exportPath = format === "pdf" ? "export/pdf-data" : "export/xlsx";

    const endpoint = levels ? "levels" : exportPath;

    const response = await institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/academic-reports/demographics/${endpoint}?${outgoing}`, {
      signal: request.signal,
    });

    const headers = new Headers(noCache);

    for (const key of ["content-type", "content-disposition", "retry-after", "x-request-id"]) {
      const value = response.headers.get(key);

      if (value) {
        headers.set(key, value);
      }
    }

    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json({ message: "No se pudo obtener el reporte." }, { status: 503, headers: noCache });
  }
}
