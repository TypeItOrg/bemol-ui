import "server-only";

import { parseNullableHttpResponse } from "@common/utils/http-response-error.util";

import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { StudentAcademicTrajectory } from "@features/institutional-reports/types/student-academic-trajectory.types";

export async function fetchStudentAcademicTrajectory(institutionId: string, studentId: string): Promise<StudentAcademicTrajectory | null> {
  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/students/${studentId}/trajectory`);

  return parseNullableHttpResponse(response, "No se pudo cargar la trayectoria académica del estudiante.");
}
