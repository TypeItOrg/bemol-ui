import "server-only";

import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { DetailedEnrollmentFiltersValue } from "@features/institutional-reports/types/detailed-enrollment-filters.types";
import type { DetailedEnrollmentReport } from "@features/institutional-reports/types/detailed-enrollment-report.types";

type AcademicOptionSummary = {
  id: string;
  name: string;
  year?: number | null;
};

export async function fetchDetailedEnrollmentReport(
  institutionId: string,
  filters: DetailedEnrollmentFiltersValue,
): Promise<DetailedEnrollmentReport> {
  const query = new URLSearchParams();

  if (filters.academicYearId) {
    query.set("academicYearId", filters.academicYearId);
  }

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.academicLevelId) {
    query.set("academicLevelId", filters.academicLevelId);
  }

  if (filters.status) {
    query.set("status", filters.status);
  }

  const suffix = query.size > 0 ? `?${query}` : "";

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/enrollments${suffix}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte detallado de inscripciones.");
}

async function fetchOptionById(
  institutionId: string,
  resource: "academic-years" | "training-paths",
  id?: string,
): Promise<AcademicOptionSummary | undefined> {
  if (!id) {
    return undefined;
  }

  const { items } = await fetchPage<AcademicOptionSummary>(AcademicScope.INSTITUTIONAL, institutionId, `academic-options/${resource}`, {
    id,
    size: 1,
    operation: "ENROLLMENT_APPLICATION_READ",
  });

  return items[0];
}

export async function fetchDetailedEnrollmentFilterLabels(
  institutionId: string,
  filters: Pick<DetailedEnrollmentFiltersValue, "academicYearId" | "trainingPathId">,
): Promise<{ academicYearLabel?: string; trainingPathLabel?: string }> {
  const [year, trainingPath] = await Promise.all([
    fetchOptionById(institutionId, "academic-years", filters.academicYearId),
    fetchOptionById(institutionId, "training-paths", filters.trainingPathId),
  ]);

  return {
    academicYearLabel: year?.year ? String(year.year) : undefined,
    trainingPathLabel: trainingPath?.name,
  };
}
