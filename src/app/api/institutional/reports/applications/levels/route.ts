import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";

import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { APPLICATION_REPORT_FILTERS } from "@features/institutional-reports/utils/application-report-query.util";

export async function GET(request: Request): Promise<Response> {
  const user = await getInstitutionalUser();

  if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.REPORT_APPLICATIONS_READ) || !user) {
    return Response.json(
      { message: "No tenés permisos para consultar el reporte." },
      { status: user ? 403 : 401, headers: { "cache-control": "private, no-store" } },
    );
  }

  const params = new URL(request.url).searchParams;

  const query = new URLSearchParams();

  for (const key of [...APPLICATION_REPORT_FILTERS, "id", "page", "size", "search"]) {
    const value = params.get(key);

    if (value) {
      query.set(key, key === "search" ? value.slice(0, 100) : value);
    }
  }

  try {
    return await createPassthroughResponse(
      await institutionalApiFetch(`/api/v1/institutions/${user.institutionId}/academic-reports/applications/levels?${query}`, {
        signal: request.signal,
      }),
    );
  } catch {
    return Response.json({ message: "No se pudieron cargar los niveles." }, { status: 503, headers: { "cache-control": "private, no-store" } });
  }
}
