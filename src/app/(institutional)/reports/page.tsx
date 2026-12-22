import { Suspense, type ReactElement } from "react";

import type { Metadata } from "next";

import { ChartNoAxesCombinedIcon, CircleCheckIcon, GraduationCapIcon, Music2Icon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { Skeleton } from "@common/components/ui/skeleton";
import type { QueryParamValue } from "@common/types/query-param.types";
import { isValidUuid } from "@common/utils/uuid.util";

import type { CourseEnrollmentSearchParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { InstitutionalAccessDenied } from "@features/institutional-auth/components/institutional-access-denied";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { getInstitutionalMetadata } from "@features/institutional-auth/utils/institutional-metadata.util";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { AcademicReportRanking } from "@features/institutional-reports/components/academic-report-ranking";
import { DemographicReportSection } from "@features/institutional-reports/components/demographic-report-section";
import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import { InstrumentReportSection } from "@features/institutional-reports/components/instrument-report-section";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import {
  fetchInstitutionalAcademicReport,
  fetchInstrumentEnrollmentCounts,
  fetchReportAcademicYear,
} from "@features/institutional-reports/services/instrument-report.service";
import { parseDemographicReferenceDate } from "@features/institutional-reports/utils/demographic-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";
import { PlatformDashboardSkeleton } from "@features/platform-dashboard/components/platform-dashboard-skeleton";

const title = "Indicadores y reportes";

type ReportSearchParams = CourseEnrollmentSearchParams & {
  academicYearId?: QueryParamValue;
  trainingPathId?: QueryParamValue;
  academicLevelId?: QueryParamValue;
  referenceDate?: QueryParamValue;
  instrumentId?: QueryParamValue;
  metric?: QueryParamValue;
  report?: QueryParamValue;
};

type ReportSection = "dashboard" | "instruments" | "teachers" | "approvals" | "demographics";

function getReportSection(params: ReportSearchParams): ReportSection {
  if (params.report === "teachers" || params.report === "approvals" || params.report === "instruments" || params.report === "demographics") {
    return params.report;
  }

  return isValidUuid(params.instrumentId) || params.metric === "active" || params.metric === "total" ? "instruments" : "dashboard";
}

export async function generateMetadata(): Promise<Metadata> {
  return getInstitutionalMetadata(title);
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<ReportSearchParams> }): Promise<ReactElement> {
  const user = await requireInstitutionalUser();

  if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ)) {
    return <InstitutionalAccessDenied description="No tenés permisos para consultar los reportes de cursadas." />;
  }

  const params = await searchParams;

  const section = getReportSection(params);

  return (
    <PlatformPageShell
      title={title}
      breadcrumb={<InstitutionalBreadcrumb />}
      contentVariant={section === "dashboard" ? "plain" : "surface"}
      actions={<PlatformPageIcon icon={ChartNoAxesCombinedIcon} />}
    >
      <Suspense
        fallback={
          section === "dashboard" ? (
            <PlatformDashboardSkeleton label="Cargando indicadores académicos" />
          ) : (
            <Skeleton className="h-56 w-full" role="status" aria-label="Cargando reporte" />
          )
        }
      >
        <DataTableNavigationProvider>
          <ReportContent institutionId={user.institutionId} searchParams={params} section={section} />
        </DataTableNavigationProvider>
      </Suspense>
    </PlatformPageShell>
  );
}

async function ReportContent({
  institutionId,
  searchParams,
  section,
}: {
  institutionId: string;
  searchParams: ReportSearchParams;
  section: ReportSection;
}): Promise<ReactElement> {
  const { academicYearId, trainingPathId, academicLevelId, referenceDate, instrumentId, metric: requestedMetric } = searchParams;

  const selectedYearId = isValidUuid(academicYearId) ? academicYearId : undefined;

  const metric = requestedMetric === "active" || requestedMetric === "total" ? requestedMetric : undefined;

  const search = typeof searchParams.search === "string" ? searchParams.search.trim().slice(0, 100) : "";

  const academicYear = await fetchReportAcademicYear(institutionId, selectedYearId);

  if (!academicYear) {
    return (
      <DashboardEmptyState icon={Music2Icon} title="No hay ciclos lectivos" description="El reporte estará disponible cuando se registre un ciclo." />
    );
  }

  if (section === "dashboard") {
    const [dashboard, instruments] = await Promise.all([
      fetchInstitutionalAcademicReport(institutionId, academicYear.id),
      fetchInstrumentEnrollmentCounts(institutionId, academicYear.id),
    ]);

    return (
      <InstitutionalAcademicDashboard institutionId={institutionId} academicYear={academicYear} dashboard={dashboard} instruments={instruments} />
    );
  }

  if (section === "demographics") {
    return (
      <DemographicReportSection
        institutionId={institutionId}
        academicYear={academicYear}
        trainingPathId={isValidUuid(trainingPathId) ? trainingPathId : undefined}
        academicLevelId={isValidUuid(academicLevelId) ? academicLevelId : undefined}
        referenceDate={parseDemographicReferenceDate(referenceDate)}
      />
    );
  }

  if (section === "teachers" || section === "approvals") {
    const dashboard = await fetchInstitutionalAcademicReport(institutionId, academicYear.id);

    const teachers = section === "teachers";

    const icon = teachers ? GraduationCapIcon : CircleCheckIcon;

    const entries = teachers ? dashboard.teachers : dashboard.approvedSpaces;

    return (
      <>
        <ReportBackToDashboard academicYearId={academicYear.id} />
        <SectionHeader
          icon={icon}
          title={teachers ? "Estudiantes por docente" : "Espacios curriculares aprobados"}
          description={teachers ? "Estudiantes únicos de las clases asignadas a cada docente." : "Cursadas con resultado Aprobado por espacio."}
          descriptionBreakpoint="sm"
        />
        <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} />
        {entries.length > 0 ? (
          <div className="bg-muted/50 rounded-lg p-4 sm:p-5">
            <AcademicReportRanking key={academicYear.id} entries={entries} searchLabel={teachers ? "Buscar docente" : "Buscar espacio curricular"} />
          </div>
        ) : (
          <DashboardEmptyState
            icon={icon}
            title={teachers ? "Sin estudiantes por docente" : "Sin aprobaciones"}
            description="No hay resultados para este ciclo."
          />
        )}
      </>
    );
  }

  return (
    <InstrumentReportSection
      institutionId={institutionId}
      academicYear={academicYear}
      selectedYearId={selectedYearId}
      instrumentId={typeof instrumentId === "string" ? instrumentId : undefined}
      metric={metric}
      search={search}
      searchParams={searchParams}
    />
  );
}
