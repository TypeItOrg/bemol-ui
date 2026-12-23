import type { ReactElement } from "react";

import { ClipboardListIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import { DetailedEnrollmentFilters } from "@features/institutional-reports/components/detailed-enrollment-filters";
import { DetailedEnrollmentOverview } from "@features/institutional-reports/components/detailed-enrollment-overview";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import {
  fetchDetailedEnrollmentFilterLabels,
  fetchDetailedEnrollmentReport,
} from "@features/institutional-reports/services/detailed-enrollment-report.service";
import type { DetailedEnrollmentFiltersValue } from "@features/institutional-reports/types/detailed-enrollment-filters.types";

export async function DetailedEnrollmentSection({
  institutionId,
  filters,
  showBackToDashboard,
}: {
  institutionId: string;
  filters: DetailedEnrollmentFiltersValue;
  showBackToDashboard: boolean;
}): Promise<ReactElement> {
  const [report, labels] = await Promise.all([
    fetchDetailedEnrollmentReport(institutionId, filters),
    fetchDetailedEnrollmentFilterLabels(institutionId, {
      academicYearId: filters.academicYearId,
      trainingPathId: filters.trainingPathId,
    }),
  ]);

  const reportKey = JSON.stringify([filters.academicYearId ?? "", filters.trainingPathId ?? "", filters.academicLevelId ?? "", filters.status ?? ""]);

  return (
    <>
      {showBackToDashboard ? <ReportBackToDashboard academicYearId={filters.academicYearId} /> : null}
      <SectionHeader
        icon={ClipboardListIcon}
        title="Reporte detallado de inscripciones"
        description="Consulta unificada de postulantes, datos demográficos, secundaria, turno, autorización de foto y voz y espacios asociados."
        descriptionBreakpoint="sm"
      />
      <DetailedEnrollmentFilters institutionId={institutionId} filters={filters} labels={labels} availableLevels={report.availableLevels} />
      <DetailedEnrollmentOverview key={reportKey} report={report} />
    </>
  );
}
