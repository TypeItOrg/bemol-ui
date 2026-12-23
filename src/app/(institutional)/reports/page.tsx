import { Suspense, type ReactElement } from "react";

import type { Metadata } from "next";

import { ChartNoAxesCombinedIcon } from "lucide-react";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { Skeleton } from "@common/components/ui/skeleton";
import { isValidUuid } from "@common/utils/uuid.util";

import { InstitutionalAccessDenied } from "@features/institutional-auth/components/institutional-access-denied";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { getInstitutionalMetadata } from "@features/institutional-auth/utils/institutional-metadata.util";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { DetailedEnrollmentSection } from "@features/institutional-reports/components/detailed-enrollment-section";
import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import { InstrumentReportDetail } from "@features/institutional-reports/components/instrument-report-detail";
import { ReportListContent } from "@features/institutional-reports/components/report-list-content";
import { ReportListShell } from "@features/institutional-reports/components/report-list-shell";
import { ReportWithoutYears } from "@features/institutional-reports/components/report-without-years";
import {
  fetchInstitutionalAcademicReport,
  fetchInstrumentEnrollmentCounts,
  fetchReportAcademicYear,
} from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";
import { REPORT_SECTIONS } from "@features/institutional-reports/types/report-section.types";
import { getReportAcademicYearId } from "@features/institutional-reports/utils/academic-report.util";
import { parseDetailedEnrollmentStatus } from "@features/institutional-reports/utils/detailed-enrollment-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";
import { PlatformDashboardSkeleton } from "@features/platform-dashboard/components/platform-dashboard-skeleton";

const title = "Reportes";

export async function generateMetadata(): Promise<Metadata> {
  return getInstitutionalMetadata(title);
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<ReportSearchParams> }): Promise<ReactElement> {
  const user = await requireInstitutionalUser();

  const canReadCourseReports = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ);

  const canReadEnrollmentReport = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ENROLLMENT_APPLICATION_READ);

  if (!canReadCourseReports && !canReadEnrollmentReport) {
    return <InstitutionalAccessDenied description="No tenés permisos para consultar los reportes institucionales." />;
  }

  const params = await searchParams;

  const isEnrollments = params.report === "enrollments" || (!params.report && !canReadCourseReports);

  if (isEnrollments) {
    if (!canReadEnrollmentReport) {
      return <InstitutionalAccessDenied description="No tenés permisos para consultar el reporte detallado de inscripciones." />;
    }

    return (
      <PlatformPageShell
        title={title}
        breadcrumb={<InstitutionalBreadcrumb />}
        contentVariant="surface"
        actions={<PlatformPageIcon icon={ChartNoAxesCombinedIcon} />}
      >
        <Suspense fallback={<ReportSkeleton />}>
          <DataTableNavigationProvider>
            <DetailedEnrollmentSection
              institutionId={user.institutionId}
              filters={{
                academicYearId: getReportAcademicYearId(params),
                trainingPathId: isValidUuid(params.trainingPathId) ? params.trainingPathId : undefined,
                academicLevelId: isValidUuid(params.academicLevelId) ? params.academicLevelId : undefined,
                status: parseDetailedEnrollmentStatus(params.status),
              }}
              showBackToDashboard={canReadCourseReports}
            />
          </DataTableNavigationProvider>
        </Suspense>
      </PlatformPageShell>
    );
  }

  if (!canReadCourseReports) {
    return <InstitutionalAccessDenied description="No tenés permisos para consultar los reportes de cursadas." />;
  }

  const section = REPORT_SECTIONS.find((candidate) => candidate === params.report);

  if (!section) {
    return (
      <PlatformPageShell
        title={title}
        breadcrumb={<InstitutionalBreadcrumb />}
        contentVariant="plain"
        actions={<PlatformPageIcon icon={ChartNoAxesCombinedIcon} />}
      >
        <Suspense fallback={<PlatformDashboardSkeleton label="Cargando reportes" />}>
          <DataTableNavigationProvider>
            <DashboardContent institutionId={user.institutionId} searchParams={params} canReadEnrollmentReport={canReadEnrollmentReport} />
          </DataTableNavigationProvider>
        </Suspense>
      </PlatformPageShell>
    );
  }

  const list = (
    <ReportListShell academicYearId={getReportAcademicYearId(params)} section={section}>
      <Suspense fallback={<ReportSkeleton />}>
        <DataTableNavigationProvider>
          <ReportListContent institutionId={user.institutionId} searchParams={params} section={section} />
        </DataTableNavigationProvider>
      </Suspense>
    </ReportListShell>
  );

  if (section !== "instruments" || !isValidUuid(params.instrumentId)) {
    return list;
  }

  return (
    <Suspense
      fallback={
        <ReportListShell academicYearId={getReportAcademicYearId(params)} section={section}>
          <ReportSkeleton />
        </ReportListShell>
      }
    >
      <InstrumentReportDetail institutionId={user.institutionId} instrumentId={params.instrumentId} searchParams={params} fallback={list} />
    </Suspense>
  );
}

function ReportSkeleton(): ReactElement {
  return <Skeleton className="h-56 w-full" role="status" aria-label="Cargando reporte" />;
}

async function DashboardContent({
  institutionId,
  searchParams,
  canReadEnrollmentReport,
}: ReportContentProps & { canReadEnrollmentReport: boolean }): Promise<ReactElement> {
  const academicYear = await fetchReportAcademicYear(institutionId, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return <ReportWithoutYears />;
  }

  const [dashboard, instruments] = await Promise.all([
    fetchInstitutionalAcademicReport(institutionId, academicYear.id),
    fetchInstrumentEnrollmentCounts(institutionId, academicYear.id),
  ]);

  return (
    <InstitutionalAcademicDashboard
      institutionId={institutionId}
      academicYear={academicYear}
      dashboard={dashboard}
      instruments={instruments}
      canReadEnrollmentReport={canReadEnrollmentReport}
    />
  );
}
