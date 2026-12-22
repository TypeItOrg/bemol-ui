import "server-only";

import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";

export async function fetchReportAcademicYear(
  institutionId: string,
  academicYearId?: string,
): Promise<Pick<AcademicYear, "id" | "year"> | undefined> {
  const fetchYear = async (filter: { id?: string; active?: boolean }) => {
    const { items } = await fetchPage<Pick<AcademicYear, "id" | "year">>(
      AcademicScope.INSTITUTIONAL,
      institutionId,
      "academic-options/academic-years",
      { size: 1, operation: "COURSE_ENROLLMENT_READ", ...filter },
    );

    return items[0];
  };

  if (academicYearId) {
    const selected = await fetchYear({ id: academicYearId });

    if (selected) {
      return selected;
    }
  }

  return (await fetchYear({ active: true })) ?? (await fetchYear({}));
}

export async function fetchInstrumentEnrollmentCounts(institutionId: string, academicYearId: string): Promise<InstrumentEnrollmentCount[]> {
  const query = new URLSearchParams({ academicYearId });

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/course-enrollments/by-instrument?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte por instrumento.");
}

export async function fetchInstitutionalAcademicReport(institutionId: string, academicYearId: string): Promise<InstitutionalAcademicReport> {
  const query = new URLSearchParams({ academicYearId });

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el panel de indicadores académicos.");
}
