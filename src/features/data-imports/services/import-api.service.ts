import "server-only";

import type { ImportType } from "@features/data-imports/types/import-type.types";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";

export function fetchImportApi(
  institutionId: string,
  type: ImportType,
  operation: "template" | "validate" | "confirm" | "years",
  options?: RequestInit,
  query = "",
): Promise<Response> {
  return institutionalApiFetch(`/api/v1/institutions/${institutionId}/data-imports/${type}/${operation}${query}`, options);
}

export async function fetchImportYears(institutionId: string): Promise<number[] | null> {
  try {
    const response = await fetchImportApi(institutionId, "course-enrollments", "years");

    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
