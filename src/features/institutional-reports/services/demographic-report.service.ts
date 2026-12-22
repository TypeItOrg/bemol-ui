import "server-only";

import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { StudentDemographicFiltersValue } from "@features/institutional-reports/types/student-demographic-filters.types";
import type { StudentDemographicReport } from "@features/institutional-reports/types/student-demographic-report.types";

type TrainingPathOptionSummary = {
  id: string;
  name: string;
};

export async function fetchStudentDemographicReport(
  institutionId: string,
  filters: StudentDemographicFiltersValue,
): Promise<StudentDemographicReport> {
  const query = new URLSearchParams({ academicYearId: filters.academicYearId });

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.academicLevelId) {
    query.set("academicLevelId", filters.academicLevelId);
  }

  if (filters.referenceDate) {
    query.set("referenceDate", filters.referenceDate);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/demographics?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte demográfico de estudiantes.");
}

export async function fetchDemographicTrainingPathLabel(institutionId: string, trainingPathId?: string): Promise<string | undefined> {
  if (!trainingPathId) {
    return undefined;
  }

  const { items } = await fetchPage<TrainingPathOptionSummary>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", {
    id: trainingPathId,
    size: 1,
    operation: "COURSE_ENROLLMENT_READ",
  });

  return items[0]?.name;
}
