import type { ReactElement } from "react";

import { GraduationCapIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicReportRanking } from "@features/institutional-reports/components/academic-report-ranking";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import { fetchInstitutionalAcademicReport } from "@features/institutional-reports/services/instrument-report.service";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export async function TeacherReportSection({
  institutionId,
  academicYear,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
}): Promise<ReactElement> {
  const dashboard = await fetchInstitutionalAcademicReport(institutionId, academicYear.id);

  return (
    <>
      <ReportBackToDashboard academicYearId={academicYear.id} />
      <SectionHeader
        icon={GraduationCapIcon}
        title="Estudiantes por docente"
        description="Estudiantes únicos de las clases asignadas a cada docente."
        descriptionBreakpoint="sm"
      />
      <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} />
      {dashboard.teachers.length > 0 ? (
        <div className="bg-muted/50 rounded-lg p-4 sm:p-5">
          <AcademicReportRanking key={academicYear.id} entries={dashboard.teachers} searchLabel="Buscar docente" />
        </div>
      ) : (
        <DashboardEmptyState icon={GraduationCapIcon} title="Sin estudiantes por docente" description="No hay resultados para este ciclo." />
      )}
    </>
  );
}
