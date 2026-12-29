import type { ReactElement } from "react";

import { CalendarRangeIcon } from "lucide-react";

import { DataTableFilters } from "@common/components/ui/data-table-filters";
import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { isHttpResponseError } from "@common/utils/http-response-error.util";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";
import { getQueryParamValue } from "@common/utils/query-param.util";
import { getSafeReturnTo } from "@common/utils/return-to.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { INSTRUMENT_ICONS } from "@features/academic/constants/instrument-icon.constants";
import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { parseCourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { InstrumentReportClasses } from "@features/institutional-reports/components/instrument-report-classes";
import { InstrumentReportExportMenu } from "@features/institutional-reports/components/instrument-report-export-menu";
import { InstrumentReportInstrumentFilter } from "@features/institutional-reports/components/instrument-report-filter-fields";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";
import { ReportRosterSection } from "@features/institutional-reports/components/report-roster-section";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import { REPORT_OPERATIONS } from "@features/institutional-reports/constants/report-access.constants";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import {
  fetchInstrumentReportClasses,
  fetchInstrumentReportDetail,
  fetchReportAcademicYear,
} from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getReportAcademicYearId, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

export async function InstrumentReportDetail({
  institutionId,
  instrumentId,
  searchParams,
}: ReportContentProps & { instrumentId: string }): Promise<ReactElement> {
  const operation = REPORT_OPERATIONS.instruments;

  const academicYear = await fetchReportAcademicYear(institutionId, operation, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return <ReportUnavailable description="El ciclo seleccionado no está disponible para este instrumento." />;
  }

  const pagination = parseCourseEnrollmentPaginationParams(searchParams);

  const { status, academicStatus } = pagination;

  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const classId = isValidUuid(searchParams.classId) ? searchParams.classId : undefined;

  const classPagination = parsePaginationQuery({ page: searchParams.classPage, size: searchParams.classSize });

  const [result, pathOptions] = await Promise.all([
    Promise.all([
      fetchInstrumentReportDetail(institutionId, academicYear.id, instrumentId, pagination, trainingPathId, classId),
      classId ? undefined : fetchInstrumentReportClasses(institutionId, academicYear.id, instrumentId, classPagination, trainingPathId),
    ]).catch((error) => {
      if (isHttpResponseError(error, 404) && !classId) {
        return null;
      }

      throw error;
    }),
    trainingPathId
      ? fetchPage<{ id: string; name: string }>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", {
          id: trainingPathId,
          operation,
          size: 1,
        })
      : undefined,
  ]);

  const exportFilters = { academicYearId: academicYear.id, trainingPathId, instrumentId };

  const classExport = <InstrumentReportExportMenu institutionId={institutionId} filters={{ ...exportFilters, view: "CLASSES" }} />;

  const [detail, classes] = result ?? [];

  const icon = detail ? INSTRUMENT_ICONS[detail.instrument.instrumentIcon].icon : REPORT_PAGES.instruments.icon;

  const instrumentName = detail?.instrument.instrumentName ?? "Detalle del instrumento";

  const title = detail?.selectedClass?.academicSpaceName ?? instrumentName;

  const fallback = getReportHref({ academicYearId: academicYear.id, report: "instruments", trainingPathId });

  const returnTo = new URL(getSafeReturnTo(searchParams.returnTo, fallback), "https://bemol.invalid");

  const listHref =
    returnTo.pathname === "/reports" &&
    returnTo.searchParams.get("report") === "instruments" &&
    returnTo.searchParams.get("academicYearId") === academicYear.id &&
    (returnTo.searchParams.get("trainingPathId") ?? undefined) === trainingPathId &&
    !returnTo.searchParams.has("instrumentId")
      ? returnTo.pathname + returnTo.search
      : fallback;

  const instrumentHref = getReportHref({
    academicYearId: academicYear.id,
    report: "instruments",
    instrumentId,
    trainingPathId,
    classPage: getQueryParamValue(searchParams.classPage),
    classSize: getQueryParamValue(searchParams.classSize),
    returnTo: listHref,
  });

  return (
    <PlatformPageShell
      minViewportHeight
      title={title}
      breadcrumb={
        <InstitutionalBreadcrumb
          segmentHrefs={{ reports: getReportHref({ academicYearId: academicYear.id }) }}
          trailingParents={[
            { label: REPORT_PAGES.instruments.title, href: listHref },
            ...(classId ? [{ label: instrumentName, href: instrumentHref }] : []),
          ]}
          trailingLabel={title}
        />
      }
      backHref={classId ? instrumentHref : listHref}
      actions={<PlatformPageIcon icon={icon} />}
    >
      <DataTableNavigationProvider>
        {classId ? null : (
          <DataTableFilters>
            <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} operation={operation} />
            <ReportTrainingPathFilter
              institutionId={institutionId}
              trainingPathId={trainingPathId}
              trainingPathName={pathOptions?.items[0]?.name}
              operation={operation}
            />
            <InstrumentReportInstrumentFilter
              institutionId={institutionId}
              academicYearId={academicYear.id}
              instrumentId={detail?.instrument.instrumentId}
              instrumentName={detail?.instrument.instrumentName}
            />
          </DataTableFilters>
        )}
        {detail?.instrument.hasOffer ? (
          <>
            {classes ? <InstrumentReportClasses data={classes} exportAction={classExport} /> : null}
            <ReportRosterSection
              icon={icon}
              year={academicYear.year}
              selectedClass={detail.selectedClass}
              enrollments={detail.enrollments}
              pagination={pagination}
              emptyDescription="Las cursadas de este instrumento van a aparecer acá."
              action={
                <InstrumentReportExportMenu
                  institutionId={institutionId}
                  filters={{ ...exportFilters, view: "ROSTER", classId, status, academicStatus }}
                />
              }
            />
          </>
        ) : (
          <>
            {detail ? <div className="sm:ml-auto">{classExport}</div> : null}
            <ReportEmptyState
              icon={<CalendarRangeIcon className="size-5" aria-hidden="true" />}
              title="Sin oferta"
              description="Este instrumento no tiene cursos en el ciclo y trayecto seleccionados."
            />
          </>
        )}
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
