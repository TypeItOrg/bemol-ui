import { Suspense, type ReactElement } from "react";

import type { Metadata } from "next";

import { ChartNoAxesCombinedIcon } from "lucide-react";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { Skeleton } from "@common/components/ui/skeleton";
import { isHttpResponseError } from "@common/utils/http-response-error.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { InstitutionalAccessDenied } from "@features/institutional-auth/components/institutional-access-denied";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { getInstitutionalMetadata } from "@features/institutional-auth/utils/institutional-metadata.util";
import { hasAnyInstitutionalPermission, hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { ApplicationReportCard } from "@features/institutional-reports/components/application-report-card";
import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import { InstrumentReportDetail } from "@features/institutional-reports/components/instrument-report-detail";
import { ReportLinkList } from "@features/institutional-reports/components/report-link-list";
import { ReportListContent } from "@features/institutional-reports/components/report-list-content";
import { ReportListShell } from "@features/institutional-reports/components/report-list-shell";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import { ReportWithoutYears } from "@features/institutional-reports/components/report-without-years";
import { SpaceResultRoster } from "@features/institutional-reports/components/space-result-roster";
import { StudentHistoryCard } from "@features/institutional-reports/components/student-history-card";
import { TeacherReportDetail } from "@features/institutional-reports/components/teacher-report-detail";
import { REPORT_OPERATIONS, REPORT_PERMISSIONS } from "@features/institutional-reports/constants/report-access.constants";
import { fetchInstitutionalAcademicReport, fetchReportAcademicYear } from "@features/institutional-reports/services/instrument-report.service";
import type { ReportOperation } from "@features/institutional-reports/types/report-operation.types";
import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";
import { REPORT_SECTIONS } from "@features/institutional-reports/types/report-section.types";
import { getReportAcademicYearId, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { getSpaceResultCategory } from "@features/institutional-reports/utils/space-result-query.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";
import { PlatformDashboardSkeleton } from "@features/platform-dashboard/components/platform-dashboard-skeleton";

const title = "Reportes";

const deniedDescription = "No tenés permisos para consultar este reporte.";

export async function generateMetadata(): Promise<Metadata> {
  return getInstitutionalMetadata(title);
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<ReportSearchParams> }): Promise<ReactElement> {
  const user = await requireInstitutionalUser();

  const { institutionId } = user;

  if (!hasAnyInstitutionalPermission(user, REPORT_PERMISSIONS)) {
    return <InstitutionalAccessDenied description={deniedDescription} />;
  }

  const params = await searchParams;

  const section = REPORT_SECTIONS.find((candidate) => candidate === params.report);

  const academicYearId = getReportAcademicYearId(params);

  const resultCategory = getSpaceResultCategory(params.category);

  const invalidParams =
    (params.report !== undefined && !section) ||
    (params.academicYearId !== undefined && !academicYearId) ||
    (params.classId !== undefined && (!isValidUuid(params.classId) || (!isValidUuid(params.instrumentId) && !isValidUuid(params.teacherId)))) ||
    (params.teacherId !== undefined && (section !== "teachers" || !isValidUuid(params.teacherId))) ||
    (params.studentId !== undefined && (section !== "student-history" || !isValidUuid(params.studentId))) ||
    (params.trainingPathId !== undefined &&
      ((section !== "instruments" &&
        section !== "demographics" &&
        section !== "teachers" &&
        section !== "approvals" &&
        section !== "student-history" &&
        section !== "applications") ||
        !isValidUuid(params.trainingPathId))) ||
    (params.levelId !== undefined &&
      ((section !== "demographics" && section !== "approvals" && section !== "student-history" && section !== "applications") ||
        !isValidUuid(params.levelId))) ||
    (params.studyPlanId !== undefined && ((section !== "approvals" && section !== "student-history") || !isValidUuid(params.studyPlanId))) ||
    ((params.spaceId !== undefined || params.category !== undefined) &&
      (section !== "approvals" || !isValidUuid(params.spaceId) || !resultCategory)) ||
    [params.instrumentId, params.filterInstrumentId].some((id) => id !== undefined && (section !== "instruments" || !isValidUuid(id)));

  if (section && !hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION[REPORT_OPERATIONS[section]])) {
    return <InstitutionalAccessDenied description={deniedDescription} />;
  }

  if (invalidParams) {
    return <ReportUnavailablePage description="El reporte o los filtros solicitados no están disponibles." />;
  }

  if (!section) {
    const operations = Object.values(REPORT_OPERATIONS).filter((operation) => hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION[operation]));

    return (
      <PlatformPageShell
        title={title}
        breadcrumb={<InstitutionalBreadcrumb />}
        contentVariant="plain"
        actions={<PlatformPageIcon icon={ChartNoAxesCombinedIcon} />}
      >
        <Suspense fallback={<PlatformDashboardSkeleton label="Cargando reportes" />}>
          <DataTableNavigationProvider>
            <ReportContent load={() => dashboardContent(institutionId, operations, academicYearId)} />
          </DataTableNavigationProvider>
        </Suspense>
      </PlatformPageShell>
    );
  }

  const instrumentId = isValidUuid(params.instrumentId) ? params.instrumentId : undefined;

  const teacherId = isValidUuid(params.teacherId) ? params.teacherId : undefined;

  let loadDetail: (() => Promise<ReactElement>) | undefined;

  if (section === "instruments" && instrumentId) {
    loadDetail = () => InstrumentReportDetail({ institutionId, instrumentId, searchParams: params });
  } else if (section === "teachers" && teacherId) {
    loadDetail = () => TeacherReportDetail({ institutionId, teacherId, searchParams: params });
  } else if (section === "approvals" && isValidUuid(params.spaceId) && resultCategory) {
    const spaceId = params.spaceId;

    loadDetail = () => SpaceResultRoster({ institutionId, spaceId, category: resultCategory, searchParams: params });
  }

  if (loadDetail) {
    return (
      <Suspense
        fallback={
          <ReportListShell academicYearId={academicYearId} section={section}>
            <ReportSkeleton />
          </ReportListShell>
        }
      >
        <ReportContent load={loadDetail} fullPage />
      </Suspense>
    );
  }

  return (
    <ReportListShell academicYearId={academicYearId} section={section}>
      <Suspense fallback={<ReportSkeleton />}>
        <DataTableNavigationProvider>
          <ReportContent load={() => ReportListContent({ institutionId, searchParams: params, section })} />
        </DataTableNavigationProvider>
      </Suspense>
    </ReportListShell>
  );
}

function ReportSkeleton(): ReactElement {
  return <Skeleton className="h-56 w-full" role="status" aria-label="Cargando reporte" />;
}

async function ReportContent({ load, fullPage = false }: { load: () => Promise<ReactElement>; fullPage?: boolean }): Promise<ReactElement> {
  try {
    return await load();
  } catch (error) {
    if (isHttpResponseError(error, 403)) {
      return <InstitutionalAccessDenied description={deniedDescription} />;
    }

    if (isHttpResponseError(error, 404)) {
      const Unavailable = fullPage ? ReportUnavailablePage : ReportUnavailable;

      return <Unavailable description="El ciclo, el trayecto o el detalle solicitado no está disponible." />;
    }

    throw error;
  }
}

function ReportUnavailablePage({ description }: { description: string }): ReactElement {
  return (
    <PlatformPageShell title={title} breadcrumb={<InstitutionalBreadcrumb />} actions={<PlatformPageIcon icon={ChartNoAxesCombinedIcon} />}>
      <ReportUnavailable description={description} />
    </PlatformPageShell>
  );
}

async function dashboardContent(institutionId: string, operations: ReportOperation[], academicYearId?: string): Promise<ReactElement> {
  if (operations.length === 0) {
    return <ReportUnavailable description="Todavía no hay reportes disponibles para tus permisos." />;
  }

  const canViewDemographics = operations.includes("REPORT_DEMOGRAPHICS_READ");

  const showStudentHistory = operations.includes("REPORT_STUDENT_HISTORY_READ");

  const canViewApplications = operations.includes("REPORT_APPLICATIONS_READ");

  for (const operation of operations.filter((permission) => permission !== "REPORT_STUDENT_HISTORY_READ")) {
    const academicYear = await fetchReportAcademicYear(institutionId, operation, academicYearId);

    if (academicYear) {
      const [dashboard, demographicsYear, applicationsYear] = await Promise.all([
        operation === "REPORT_DEMOGRAPHICS_READ" || operation === "REPORT_APPLICATIONS_READ"
          ? { sections: [], cycle: null, history: null, teachers: null, approvedSpaces: null, instruments: null }
          : fetchInstitutionalAcademicReport(institutionId, academicYear.id),
        canViewDemographics ? fetchReportAcademicYear(institutionId, "REPORT_DEMOGRAPHICS_READ", academicYear.id) : undefined,
        canViewApplications ? fetchReportAcademicYear(institutionId, "REPORT_APPLICATIONS_READ", academicYear.id) : undefined,
      ]);

      const demographicsHref = canViewDemographics ? getReportHref({ report: "demographics", academicYearId: demographicsYear?.id }) : undefined;

      return (
        <InstitutionalAcademicDashboard
          institutionId={institutionId}
          academicYear={academicYear}
          dashboard={dashboard}
          operation={operation}
          demographicsHref={demographicsHref}
          applicationsHref={canViewApplications ? getReportHref({ report: "applications", academicYearId: applicationsYear?.id }) : undefined}
          showStudentHistory={showStudentHistory}
        />
      );
    }
  }

  if (showStudentHistory || canViewApplications) {
    return (
      <ReportLinkList>
        {canViewApplications ? <ApplicationReportCard /> : null}
        {showStudentHistory ? <StudentHistoryCard /> : null}
      </ReportLinkList>
    );
  }

  return academicYearId ? <ReportUnavailable description="El ciclo seleccionado no está disponible para tus reportes." /> : <ReportWithoutYears />;
}
