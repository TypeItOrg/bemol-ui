import "server-only";

import { parseHttpResponse, parseNullableHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { TeacherActivityDetail } from "@features/institutional-reports/types/teacher-activity-detail.types";
import type { TeacherActivityFiltersValue } from "@features/institutional-reports/types/teacher-activity-filters.types";
import type { TeacherActivityReport } from "@features/institutional-reports/types/teacher-activity-report.types";

type TrainingPathOptionSummary = {
  id: string;
  name: string;
};

export async function fetchTeacherActivityReport(institutionId: string, filters: TeacherActivityFiltersValue): Promise<TeacherActivityReport> {
  const query = new URLSearchParams({ academicYearId: filters.academicYearId });

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/teachers?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte de actividad académica por docente.");
}

export async function fetchTeacherActivityDetail(
  institutionId: string,
  teacherId: string,
  filters: TeacherActivityFiltersValue,
): Promise<TeacherActivityDetail | null> {
  const query = new URLSearchParams({ academicYearId: filters.academicYearId });

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/teachers/${teacherId}?${query}`);

  return parseNullableHttpResponse(response, "No se pudo cargar el detalle de actividad académica del docente.");
}

export async function fetchTeacherActivityTrainingPathLabel(institutionId: string, trainingPathId?: string): Promise<string | undefined> {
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
