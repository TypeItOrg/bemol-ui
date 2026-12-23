import type { ReactElement } from "react";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";

import { INSTRUMENT_ICONS } from "@features/academic/constants/instrument-icon.constants";
import { CourseEnrollmentFilters } from "@features/course-enrollments/components/course-enrollment-filters";
import { CourseEnrollmentTable } from "@features/course-enrollments/components/course-enrollment-table";
import { fetchInstitutionalCourseEnrollments } from "@features/course-enrollments/services/course-enrollment.service";
import { parseCourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { fetchInstrumentEnrollmentCounts, fetchReportAcademicYear } from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getReportAcademicYearId, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

export async function InstrumentReportDetail({
  institutionId,
  instrumentId,
  searchParams,
  fallback,
}: ReportContentProps & { instrumentId: string; fallback: ReactElement }): Promise<ReactElement> {
  const academicYear = await fetchReportAcademicYear(institutionId, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return fallback;
  }

  const { page, size, status, academicStatus } = parseCourseEnrollmentPaginationParams(searchParams);

  const [instruments, data] = await Promise.all([
    fetchInstrumentEnrollmentCounts(institutionId, academicYear.id),
    fetchInstitutionalCourseEnrollments(institutionId, { page, size, status, academicStatus, instrumentId, academicYearId: academicYear.id }),
  ]);

  const instrument = instruments.find((item) => item.instrumentId === instrumentId);

  // The instrument has no courses in the chosen year.
  if (!instrument) {
    return fallback;
  }

  const listHref = getReportHref({ academicYearId: academicYear.id, report: "instruments" });

  return (
    <PlatformPageShell
      title={instrument.instrumentName}
      breadcrumb={
        <InstitutionalBreadcrumb
          segmentHrefs={{ reports: getReportHref({ academicYearId: academicYear.id }) }}
          trailingParents={[{ label: REPORT_PAGES.instruments.title, href: listHref }]}
          trailingLabel={instrument.instrumentName}
        />
      }
      backHref={listHref}
      actions={<PlatformPageIcon icon={INSTRUMENT_ICONS[instrument.instrumentIcon].icon} />}
    >
      <DataTableNavigationProvider>
        <CourseEnrollmentFilters size={size} status={status} academicStatus={academicStatus}>
          <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} />
        </CourseEnrollmentFilters>
        <CourseEnrollmentTable
          data={data}
          page={page}
          size={size}
          status={status}
          academicStatus={academicStatus}
          emptyMessage="No hay cursadas para mostrar."
          detailBasePath="/course-enrollments"
        />
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
