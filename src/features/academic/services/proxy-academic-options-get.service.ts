import { z } from "zod";

import { createPassthroughResponse } from "@common/utils/create-passthrough-response.util";

import { academicApiFetch } from "@features/academic/services/academic-api-fetch.service";
import { ACADEMIC_OPTION_OPERATIONS } from "@features/academic/types/academic-option-operation.types";
import { getAcademicApiBase, type AcademicScope } from "@features/academic/utils/academic-scope.util";

const academicOptionsRequestSchema = z.object({
  operation: z.enum(ACADEMIC_OPTION_OPERATIONS).optional(),
  resource: z.enum(["training-paths", "academic-spaces", "study-plans", "academic-years", "instruments"]),
  institutionId: z.uuid(),
  active: z.enum(["true", "false", "all"]).default("true"),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(50).default(50),
  search: z.string().trim().max(100).default(""),
  published: z.enum(["true", "false"]).optional(),
  trainingPathId: z.uuid().optional(),
  academicYearId: z.uuid().optional(),
  id: z.uuid().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional(),
});

const DEFAULT_SORT_BY_RESOURCE: Record<"training-paths" | "academic-spaces" | "study-plans" | "academic-years" | "instruments", string> = {
  instruments: "name,asc",
  "academic-spaces": "name,asc",
  "academic-years": "year,desc",
  "study-plans": "name,asc",
  "training-paths": "name,asc",
};

export async function proxyAcademicOptionsGet(request: Request, resourceSegment: string, scope: AcademicScope): Promise<Response> {
  const { searchParams } = new URL(request.url);

  const parsed = academicOptionsRequestSchema.safeParse({
    ...Object.fromEntries(searchParams),
    resource: resourceSegment,
  });

  if (!parsed.success) {
    return Response.json({ message: "Los parámetros de opciones académicas no son válidos." }, { status: 400 });
  }

  const backendParams = new URLSearchParams({
    deleted: "false",
    page: String(parsed.data.page),
    size: String(parsed.data.size),
    sort: DEFAULT_SORT_BY_RESOURCE[parsed.data.resource],
  });

  if (parsed.data.operation) {
    backendParams.set("operation", parsed.data.operation);
  }

  if (parsed.data.active !== "all") {
    backendParams.set("active", parsed.data.active);
  }

  if (parsed.data.search) {
    backendParams.set("search", parsed.data.search);
  }

  if (parsed.data.published) {
    backendParams.set("published", parsed.data.published);
  }

  if (parsed.data.trainingPathId) {
    backendParams.set("trainingPathId", parsed.data.trainingPathId);
  }

  if (parsed.data.status) {
    backendParams.set("status", parsed.data.status);
  }

  const reportInstruments = parsed.data.resource === "instruments" && parsed.data.operation === "REPORT_INSTRUMENTS_READ";

  const base = getAcademicApiBase(scope, parsed.data.institutionId);

  let backendPath = `${base}/academic-options/${parsed.data.resource}?${backendParams}`;

  if (reportInstruments) {
    if (scope !== "institutional" || !parsed.data.academicYearId) {
      return Response.json({ message: "El reporte de instrumentos requiere un ciclo lectivo." }, { status: 400 });
    }

    backendParams.delete("operation");
    backendParams.delete("active");
    backendParams.delete("sort");
    backendParams.delete("deleted");
    backendParams.set("academicYearId", parsed.data.academicYearId);

    if (parsed.data.id) {
      backendParams.set("id", parsed.data.id);
    }

    backendPath = `${base}/academic-reports/instruments/options?${backendParams}`;
  }

  try {
    const response = await academicApiFetch(scope, backendPath, { signal: request.signal });

    return createPassthroughResponse(response);
  } catch {
    return Response.json({ message: "El servicio de opciones académicas no está disponible." }, { status: 503 });
  }
}
