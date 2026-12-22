import "server-only";

import { parseHttpResponse, parseNullableHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { SpaceAcademicResultCategory } from "@features/institutional-reports/types/space-academic-result-category.types";
import type { SpaceAcademicResultDetail } from "@features/institutional-reports/types/space-academic-result-detail.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";
import type { SpaceAcademicResultsReport } from "@features/institutional-reports/types/space-academic-results-report.types";
import { formatStudyPlanLabel } from "@features/institutional-reports/utils/space-academic-results.util";

type AcademicOptionSummary = {
  id: string;
  name: string;
  year?: number | null;
  versionNumber?: number | null;
};

type FilterLabels = {
  academicYearLabel?: string;
  trainingPathLabel?: string;
  studyPlanLabel?: string;
};

export async function fetchSpaceAcademicResultsReport(
  institutionId: string,
  filters: SpaceAcademicResultsFiltersValue,
): Promise<SpaceAcademicResultsReport> {
  const query = new URLSearchParams();

  if (filters.academicYearId) {
    query.set("academicYearId", filters.academicYearId);
  }

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.studyPlanId) {
    query.set("studyPlanId", filters.studyPlanId);
  }

  if (filters.academicLevelId) {
    query.set("academicLevelId", filters.academicLevelId);
  }

  const suffix = query.size > 0 ? `?${query}` : "";

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/space-results${suffix}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte de resultados por espacio curricular.");
}

export async function fetchSpaceAcademicResultDetail(
  institutionId: string,
  studyPlanSpaceId: string,
  options: { academicYearId?: string; category: SpaceAcademicResultCategory },
): Promise<SpaceAcademicResultDetail | null> {
  const query = new URLSearchParams({ category: options.category });

  if (options.academicYearId) {
    query.set("academicYearId", options.academicYearId);
  }

  const response = await institutionalApiFetch(
    `/api/v1/institutions/${institutionId}/academic-reports/space-results/${studyPlanSpaceId}/students?${query}`,
  );

  return parseNullableHttpResponse(response, "No se pudo cargar el listado de estudiantes del espacio curricular.");
}

async function fetchOptionById(
  institutionId: string,
  resource: "academic-years" | "training-paths" | "study-plans",
  id?: string,
): Promise<AcademicOptionSummary | undefined> {
  if (!id) {
    return undefined;
  }

  const { items } = await fetchPage<AcademicOptionSummary>(AcademicScope.INSTITUTIONAL, institutionId, `academic-options/${resource}`, {
    id,
    size: 1,
    operation: "COURSE_ENROLLMENT_READ",
  });

  return items[0];
}

export async function fetchSpaceAcademicFilterLabels(institutionId: string, filters: SpaceAcademicResultsFiltersValue): Promise<FilterLabels> {
  const [year, trainingPath, studyPlan] = await Promise.all([
    fetchOptionById(institutionId, "academic-years", filters.academicYearId),
    fetchOptionById(institutionId, "training-paths", filters.trainingPathId),
    fetchOptionById(institutionId, "study-plans", filters.studyPlanId),
  ]);

  return {
    academicYearLabel: year?.year ? String(year.year) : undefined,
    trainingPathLabel: trainingPath?.name,
    studyPlanLabel: studyPlan ? formatStudyPlanLabel(studyPlan.name, studyPlan.versionNumber) : undefined,
  };
}
