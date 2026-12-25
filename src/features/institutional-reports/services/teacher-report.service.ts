import "server-only";

import type { PaginatedResponse } from "@common/types/paginated-response.types";
import type { PaginationQuery } from "@common/types/pagination-query.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import type { CourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import type { TeacherReportDetail } from "@features/institutional-reports/types/teacher-report-detail.types";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";
import { getTeacherReportQuery } from "@features/institutional-reports/utils/teacher-report-query.util";

type CycleFilters = { academicYearId: string; trainingPathId?: string };
type DetailFilters = CycleFilters & { teacherId: string; classId?: string };

async function readTeacherReport<T>(institutionId: string, resource: "" | "/classes" | "/roster", query: URLSearchParams): Promise<T> {
  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/teachers${resource}?${query}`);

  return parseHttpResponse<T>(response, "No se pudo cargar el reporte de docentes.");
}

export function fetchTeacherReportSummary(
  institutionId: string,
  filters: CycleFilters,
  pagination: PaginationQuery,
): Promise<PaginatedResponse<TeacherStudentCount>> {
  const query = getTeacherReportQuery({
    ...filters,
    search: pagination.search?.slice(0, 100),
    page: String(pagination.page),
    size: String(pagination.size),
  });

  return readTeacherReport(institutionId, "", query);
}

export function fetchTeacherReportClasses(
  institutionId: string,
  filters: Omit<DetailFilters, "classId">,
  pagination: PaginationQuery,
): Promise<PaginatedResponse<InstrumentReportClass>> {
  const query = getTeacherReportQuery({ ...filters, page: String(pagination.page), size: String(pagination.size) });

  return readTeacherReport(institutionId, "/classes", query);
}

export function fetchTeacherReportRoster(
  institutionId: string,
  filters: DetailFilters,
  { page, size, status, academicStatus }: CourseEnrollmentPaginationParams,
): Promise<TeacherReportDetail> {
  const query = getTeacherReportQuery({ ...filters, page: String(page), size: String(size), status, academicStatus });

  return readTeacherReport(institutionId, "/roster", query);
}
