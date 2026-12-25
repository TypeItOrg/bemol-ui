import type { ReactElement } from "react";

import { GraduationCapIcon } from "lucide-react";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { isHttpResponseError } from "@common/utils/http-response-error.util";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";
import { getSafeReturnTo } from "@common/utils/return-to.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { CourseEnrollmentFilters } from "@features/course-enrollments/components/course-enrollment-filters";
import { parseCourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { AcademicReportRosterTable } from "@features/institutional-reports/components/academic-report-roster-table";
import { InstrumentReportClasses, InstrumentReportRosterHeading } from "@features/institutional-reports/components/instrument-report-classes";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import { TeacherReportExportMenu } from "@features/institutional-reports/components/teacher-report-export-menu";
import { fetchReportAcademicYear } from "@features/institutional-reports/services/instrument-report.service";
import { fetchTeacherReportClasses, fetchTeacherReportRoster } from "@features/institutional-reports/services/teacher-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getReportAcademicYearId, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

const operation = "REPORT_TEACHERS_READ";

export async function TeacherReportDetail({
  institutionId,
  searchParams,
  teacherId,
}: ReportContentProps & { teacherId: string }): Promise<ReactElement> {
  const academicYear = await fetchReportAcademicYear(institutionId, operation, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return <ReportUnavailable description="El ciclo seleccionado no está disponible para este docente." />;
  }

  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const classId = isValidUuid(searchParams.classId) ? searchParams.classId : undefined;

  const rosterPagination = parseCourseEnrollmentPaginationParams(searchParams);

  const classPagination = parsePaginationQuery({ page: searchParams.classPage, size: searchParams.classSize });

  const filters = { academicYearId: academicYear.id, trainingPathId, teacherId };

  const result = await Promise.all([
    fetchTeacherReportRoster(institutionId, { ...filters, classId }, rosterPagination),
    fetchTeacherReportClasses(institutionId, filters, classPagination),
  ]).catch((error) => {
    if (isHttpResponseError(error, 404)) {
      return null;
    }

    throw error;
  });

  const [roster, classes] = result ?? [];

  const title = roster ? `${roster.teacher.firstName} ${roster.teacher.lastName}` : "Detalle del docente";

  const fallback = getReportHref({ report: "teachers", academicYearId: academicYear.id, trainingPathId });

  const requestedReturn = new URL(getSafeReturnTo(searchParams.returnTo, fallback), "https://bemol.invalid");

  const listHref =
    requestedReturn.pathname === "/reports" &&
    requestedReturn.searchParams.get("report") === "teachers" &&
    requestedReturn.searchParams.get("academicYearId") === academicYear.id &&
    (requestedReturn.searchParams.get("trainingPathId") ?? undefined) === trainingPathId &&
    !requestedReturn.searchParams.has("teacherId")
      ? requestedReturn.pathname + requestedReturn.search
      : fallback;

  const { size, status, academicStatus } = rosterPagination;

  return (
    <PlatformPageShell
      minViewportHeight
      title={title}
      breadcrumb={
        <InstitutionalBreadcrumb
          segmentHrefs={{ reports: getReportHref({ academicYearId: academicYear.id }) }}
          trailingParents={[{ label: "Docentes", href: listHref }]}
          trailingLabel={title}
        />
      }
      backHref={listHref}
      actions={<PlatformPageIcon icon={GraduationCapIcon} />}
    >
      <DataTableNavigationProvider>
        <ReportFilters institutionId={institutionId} academicYear={academicYear} operation={operation} />
        {roster && classes ? (
          <>
            <InstrumentReportClasses
              data={classes}
              selectedClassId={classId}
              showAvailability={false}
              exportAction={<TeacherReportExportMenu institutionId={institutionId} filters={{ ...filters, view: "CLASSES" }} />}
            />
            <InstrumentReportRosterHeading
              selectedClassLabel={roster.selectedClassLabel}
              exportAction={
                <TeacherReportExportMenu institutionId={institutionId} filters={{ ...filters, view: "ROSTER", classId, status, academicStatus }} />
              }
            />
            <CourseEnrollmentFilters size={size} status={status} academicStatus={academicStatus} defaultStatusLabel="Matrícula efectiva" />
            <AcademicReportRosterTable
              icon={GraduationCapIcon}
              enrollments={roster.enrollments}
              hasSearch={Boolean(status || academicStatus || classId)}
              emptyDescription="Las cursadas de este docente van a aparecer acá."
            />
          </>
        ) : (
          <ReportUnavailable description="No hay clases disponibles de este docente en el ciclo y trayecto seleccionados." />
        )}
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
