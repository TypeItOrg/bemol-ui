import { importTypeSchema, importYearSchema } from "@features/data-imports/schemas/data-import.schema";
import { fetchImportApi } from "@features/data-imports/services/import-api.service";
import { canImport } from "@features/data-imports/utils/import-permission.util";
import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";

export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }): Promise<Response> {
  const { type } = await params;

  const kind = importTypeSchema.safeParse(type);

  const year = new URL(request.url).searchParams.get("year");

  const options = { headers: { "Cache-Control": "no-store" } };

  if (!kind.success || (year !== null && !importYearSchema.safeParse(year).success)) {
    return Response.json({ message: "Revisá el tipo de importación y el ciclo lectivo." }, { ...options, status: 400 });
  }

  const user = await getInstitutionalUser();

  if (!user) {
    return Response.json({ message: "Tu sesión venció." }, { ...options, status: 401 });
  }

  if (!canImport(user, kind.data)) {
    return Response.json({ message: "No tenés permisos para descargar esta plantilla." }, { ...options, status: 403 });
  }

  const query = year === null ? "" : `?${new URLSearchParams({ year })}`;

  try {
    const response = await fetchImportApi(user.institutionId, kind.data, "template", undefined, query);

    const headers = new Headers(options.headers);

    for (const key of ["Content-Type", "Content-Disposition"]) {
      const value = response.headers.get(key);

      if (value) {
        headers.set(key, value);
      }
    }

    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json({ message: "No se pudo descargar la plantilla." }, { ...options, status: 502 });
  }
}
