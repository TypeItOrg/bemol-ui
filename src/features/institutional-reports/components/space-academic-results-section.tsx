import type { ReactElement } from "react";

import { CircleCheckIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import { SpaceAcademicResultsDetail } from "@features/institutional-reports/components/space-academic-results-detail";
import { SpaceAcademicResultsFilters } from "@features/institutional-reports/components/space-academic-results-filters";
import { SpaceAcademicResultsOverview } from "@features/institutional-reports/components/space-academic-results-overview";
import {
  fetchSpaceAcademicFilterLabels,
  fetchSpaceAcademicResultDetail,
  fetchSpaceAcademicResultsReport,
} from "@features/institutional-reports/services/space-academic-results-report.service";
import type { SpaceAcademicResultCategory } from "@features/institutional-reports/types/space-academic-result-category.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";

export async function SpaceAcademicResultsSection({
  institutionId,
  filters,
  studyPlanSpaceId,
  category,
}: {
  institutionId: string;
  filters: SpaceAcademicResultsFiltersValue;
  studyPlanSpaceId?: string;
  category: SpaceAcademicResultCategory;
}): Promise<ReactElement> {
  const labels = await fetchSpaceAcademicFilterLabels(institutionId, filters);

  if (studyPlanSpaceId) {
    const detail = await fetchSpaceAcademicResultDetail(institutionId, studyPlanSpaceId, {
      academicYearId: filters.academicYearId,
      category,
    });

    if (detail) {
      return <SpaceAcademicResultsDetail detail={detail} filters={filters} category={category} academicYearLabel={labels.academicYearLabel} />;
    }
  }

  const report = await fetchSpaceAcademicResultsReport(institutionId, filters);

  const reportKey = JSON.stringify([
    filters.academicYearId ?? "",
    filters.trainingPathId ?? "",
    filters.studyPlanId ?? "",
    filters.academicLevelId ?? "",
    category,
  ]);

  return (
    <>
      <ReportBackToDashboard academicYearId={filters.academicYearId} />
      <SectionHeader
        icon={CircleCheckIcon}
        title="Resultados por espacio curricular"
        description="Estudiantes únicos aprobados (Aprobado o Promocionado) y regularizados por espacio curricular."
        descriptionBreakpoint="sm"
      />
      <SpaceAcademicResultsFilters institutionId={institutionId} filters={filters} labels={labels} availableLevels={report.availableLevels} />
      <SpaceAcademicResultsOverview key={reportKey} report={report} filters={filters} initialCategory={category} />
    </>
  );
}
