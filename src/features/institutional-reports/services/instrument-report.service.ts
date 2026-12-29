import "server-only";

import type { PaginatedResponse } from "@common/types/paginated-response.types";
import type { PaginationParams } from "@common/types/pagination-params.types";
import type { PaginationQuery } from "@common/types/pagination-query.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import type { CourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { CycleReportOperation } from "@features/institutional-reports/types/cycle-report-operation.types";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import type { InstrumentReportDetailData } from "@features/institutional-reports/types/instrument-report-detail.types";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";

export async function fetchReportAcademicYear(
  institutionId: string,
  operation: CycleReportOperation,
  academicYearId?: string,
): Promise<Pick<AcademicYear, "id" | "year"> | undefined> {
  const fetchYear = async (filter: { id?: string; active?: boolean }) => {
    const { items } = await fetchPage<Pick<AcademicYear, "id" | "year">>(
      AcademicScope.INSTITUTIONAL,
      institutionId,
      "academic-options/academic-years",
      { size: 1, operation, ...filter },
    );

    return items[0];
  };

  if (academicYearId) {
    return fetchYear({ id: academicYearId });
  }

  return (await fetchYear({ active: true })) ?? (await fetchYear({}));
}

export async function fetchInstitutionalAcademicReport(
  institutionId: string,
  academicYearId: string,
  section?: ReportSection,
): Promise<InstitutionalAcademicReport> {
  const query = new URLSearchParams({ academicYearId });

  if (section) {
    query.set("section", section.toUpperCase());
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte académico.");
}

export async function fetchInstrumentReportSummary(
  institutionId: string,
  academicYearId: string,
  { page, size, search }: PaginationQuery,
  trainingPathId?: string,
  instrumentId?: string,
): Promise<PaginatedResponse<InstrumentEnrollmentCount>> {
  const query = new URLSearchParams({ academicYearId, page: String(page), size: String(size) });

  if (search) {
    query.set("search", search.slice(0, 100));
  }

  if (trainingPathId) {
    query.set("trainingPathId", trainingPathId);
  }

  if (instrumentId) {
    query.set("instrumentId", instrumentId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/instruments?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el resumen de instrumentos.");
}

export async function fetchInstrumentReportDetail(
  institutionId: string,
  academicYearId: string,
  instrumentId: string,
  { page, size, status, academicStatus }: CourseEnrollmentPaginationParams,
  trainingPathId?: string,
  classId?: string,
): Promise<InstrumentReportDetailData> {
  const query = new URLSearchParams({ academicYearId, page: String(page), size: String(size) });

  if (status) {
    query.set("status", status);
  }

  if (academicStatus) {
    query.set("academicStatus", academicStatus);
  }

  if (trainingPathId) {
    query.set("trainingPathId", trainingPathId);
  }

  if (classId) {
    query.set("classId", classId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/instruments/${instrumentId}?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el detalle del instrumento.");
}

export async function fetchInstrumentReportClasses(
  institutionId: string,
  academicYearId: string,
  instrumentId: string,
  { page, size }: PaginationParams,
  trainingPathId?: string,
): Promise<PaginatedResponse<InstrumentReportClass>> {
  const query = new URLSearchParams({ academicYearId, page: String(page), size: String(size) });

  if (trainingPathId) {
    query.set("trainingPathId", trainingPathId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/instruments/${instrumentId}/classes?${query}`);

  return parseHttpResponse(response, "No se pudieron cargar las clases del instrumento.");
}
