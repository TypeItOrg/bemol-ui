import "server-only";

import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { InstitutionalPermission } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";

const privateHeaders = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };

export async function proxyAcademicReportExport(
  request: Request,
  report: "instruments" | "teachers" | "space-results" | "student-history" | "applications",
  permission: InstitutionalPermission,
  forwardedFilters: readonly string[],
): Promise<Response> {
  const params = new URL(request.url).searchParams;

  const format = params.get("format");

  if (format !== "xlsx" && format !== "pdf") {
    return Response.json({ message: "El formato de exportación no es válido." }, { status: 400, headers: privateHeaders });
  }

  try {
    const user = await getInstitutionalUser();

    if (!user) {
      return Response.json({ message: "Iniciá sesión para exportar el reporte." }, { status: 401, headers: privateHeaders });
    }

    if (!hasInstitutionalPermission(user, permission)) {
      return Response.json({ message: "No tenés permisos para exportar este reporte." }, { status: 403, headers: privateHeaders });
    }

    const filters = new URLSearchParams();

    for (const key of forwardedFilters) {
      const value = params.get(key);

      if (value !== null) {
        filters.set(key, value);
      }
    }

    const endpoint = format === "pdf" ? "pdf-data" : "xlsx";

    const response = await institutionalApiFetch(
      `/api/v1/institutions/${user.institutionId}/academic-reports/${report}/export/${endpoint}?${filters}`,
      { signal: request.signal },
    );

    const headers = new Headers(privateHeaders);

    for (const name of ["content-type", "content-disposition", "retry-after", "x-request-id"]) {
      const value = response.headers.get(name);

      if (value) {
        headers.set(name, value);
      }
    }

    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json({ message: "No se pudo obtener el reporte. Intentá nuevamente." }, { status: 503, headers: privateHeaders });
  }
}
