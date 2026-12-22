import "server-only";

import { parseHttpResponse, parseNullableHttpResponse } from "@common/utils/http-response-error.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import type { InstrumentAvailabilityDetail } from "@features/institutional-reports/types/instrument-availability-detail.types";
import type { InstrumentAvailabilityFiltersValue } from "@features/institutional-reports/types/instrument-availability-filters.types";
import type { InstrumentAvailabilityReport } from "@features/institutional-reports/types/instrument-availability-report.types";

type AcademicOptionName = {
  id: string;
  name: string;
};

export async function fetchInstrumentAvailabilityReport(
  institutionId: string,
  filters: InstrumentAvailabilityFiltersValue,
): Promise<InstrumentAvailabilityReport> {
  const query = new URLSearchParams({ academicYearId: filters.academicYearId });

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.instrumentId) {
    query.set("instrumentId", filters.instrumentId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/instruments?${query}`);

  return parseHttpResponse(response, "No se pudo cargar el reporte de estudiantes y disponibilidad por instrumento.");
}

export async function fetchInstrumentAvailabilityDetail(
  institutionId: string,
  instrumentId: string,
  filters: Pick<InstrumentAvailabilityFiltersValue, "academicYearId" | "trainingPathId">,
): Promise<InstrumentAvailabilityDetail | null> {
  const query = new URLSearchParams({ academicYearId: filters.academicYearId });

  if (filters.trainingPathId) {
    query.set("trainingPathId", filters.trainingPathId);
  }

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/instruments/${instrumentId}?${query}`);

  return parseNullableHttpResponse(response, "No se pudo cargar el detalle de disponibilidad del instrumento.");
}

async function fetchOptionLabel(institutionId: string, resource: "training-paths" | "instruments", id?: string): Promise<string | undefined> {
  if (!id) {
    return undefined;
  }

  const { items } = await fetchPage<AcademicOptionName>(AcademicScope.INSTITUTIONAL, institutionId, `academic-options/${resource}`, {
    id,
    size: 1,
    operation: "COURSE_ENROLLMENT_READ",
  });

  return items[0]?.name;
}

export async function fetchInstrumentAvailabilityFilterLabels(
  institutionId: string,
  filters: Pick<InstrumentAvailabilityFiltersValue, "trainingPathId" | "instrumentId">,
): Promise<{ trainingPathLabel?: string; instrumentLabel?: string }> {
  const [trainingPathLabel, instrumentLabel] = await Promise.all([
    fetchOptionLabel(institutionId, "training-paths", filters.trainingPathId),
    fetchOptionLabel(institutionId, "instruments", filters.instrumentId),
  ]);

  return { trainingPathLabel, instrumentLabel };
}
