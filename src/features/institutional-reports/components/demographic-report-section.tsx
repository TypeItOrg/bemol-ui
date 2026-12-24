import type { ReactElement } from "react";

import { UsersIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { DemographicReportFilters } from "@features/institutional-reports/components/demographic-report-filters";
import { DemographicReportOverview } from "@features/institutional-reports/components/demographic-report-overview";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import {
  fetchDemographicTrainingPathLabel,
  fetchStudentDemographicReport,
} from "@features/institutional-reports/services/demographic-report.service";

export async function DemographicReportSection({
  institutionId,
  academicYear,
  trainingPathId,
  academicLevelId,
  referenceDate,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  trainingPathId?: string;
  academicLevelId?: string;
  referenceDate?: string;
}): Promise<ReactElement> {
  const filters = {
    academicYearId: academicYear.id,
    trainingPathId,
    academicLevelId,
    referenceDate,
  };

  const [report, trainingPathLabel] = await Promise.all([
    fetchStudentDemographicReport(institutionId, filters),
    fetchDemographicTrainingPathLabel(institutionId, trainingPathId),
  ]);

  const reportKey = JSON.stringify([academicYear.id, trainingPathId ?? "", academicLevelId ?? "", referenceDate ?? ""]);

  return (
    <>
      <ReportBackToDashboard academicYearId={academicYear.id} />
      <SectionHeader
        icon={UsersIcon}
        title="Reportes demográficos de estudiantes"
        description="Estadísticas de población estudiantil única por nivel, sexo, nacionalidad, educación secundaria y rango de edad."
        descriptionBreakpoint="sm"
      />
      <DemographicReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        filters={filters}
        trainingPathLabel={trainingPathLabel}
        availableLevels={report.availableLevels}
        effectiveReferenceDate={report.referenceDate}
      />
      <DemographicReportOverview key={reportKey} report={report} />
    </>
  );
}
