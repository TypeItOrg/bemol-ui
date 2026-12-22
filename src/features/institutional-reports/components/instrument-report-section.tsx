import type { ReactElement } from "react";

import { Music2Icon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { isValidUuid } from "@common/utils/uuid.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { fetchInstitutionalCourseEnrollments } from "@features/course-enrollments/services/course-enrollment.service";
import { COURSE_ENROLLMENT_STATUS } from "@features/course-enrollments/types/course-enrollment-status.types";
import {
  parseCourseEnrollmentPaginationParams,
  type CourseEnrollmentSearchParams,
} from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { InstrumentReportDetail } from "@features/institutional-reports/components/instrument-report-detail";
import { InstrumentReportOverview } from "@features/institutional-reports/components/instrument-report-overview";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import { fetchInstrumentEnrollmentCounts } from "@features/institutional-reports/services/instrument-report.service";
import type { InstrumentReportMetric } from "@features/institutional-reports/types/instrument-report-metric.types";
import { getInstrumentReportHref } from "@features/institutional-reports/utils/instrument-report.util";

export async function InstrumentReportSection({
  institutionId,
  academicYear,
  selectedYearId,
  instrumentId,
  metric,
  search,
  searchParams,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  selectedYearId?: string;
  instrumentId?: string;
  metric?: InstrumentReportMetric;
  search: string;
  searchParams: CourseEnrollmentSearchParams;
}): Promise<ReactElement> {
  const enrollmentCounts = fetchInstrumentEnrollmentCounts(institutionId, academicYear.id);

  if (isValidUuid(instrumentId) && selectedYearId === academicYear.id) {
    const { page, size, status: requestedStatus } = parseCourseEnrollmentPaginationParams(searchParams);

    const detailMetric = metric ?? (requestedStatus === COURSE_ENROLLMENT_STATUS.ENROLLED ? "active" : "total");

    const status = detailMetric === "active" ? COURSE_ENROLLMENT_STATUS.ENROLLED : undefined;

    const [instruments, data] = await Promise.all([
      enrollmentCounts,
      fetchInstitutionalCourseEnrollments(institutionId, { page, size, status, instrumentId, academicYearId: academicYear.id }),
    ]);

    const instrument = instruments.find((item) => item.instrumentId === instrumentId);

    if (instrument) {
      return (
        <InstrumentReportDetail
          academicYear={academicYear.year}
          instrument={instrument}
          metric={detailMetric}
          data={data}
          backHref={getInstrumentReportHref(academicYear.id, detailMetric, search)}
        />
      );
    }
  }

  const instruments = await enrollmentCounts;

  const hasOnlyHistoricalEnrollments =
    instruments.some((instrument) => instrument.totalStudents > 0) && !instruments.some((instrument) => instrument.enrolledStudents > 0);

  const initialMetric = metric ?? (hasOnlyHistoricalEnrollments ? "total" : "active");

  return (
    <>
      <ReportBackToDashboard academicYearId={academicYear.id} />
      <SectionHeader
        icon={Music2Icon}
        title="Estudiantes por instrumento"
        description="Un estudiante se cuenta una vez por instrumento y el total incluye cursadas finalizadas y bajas."
        descriptionBreakpoint="sm"
      />
      <InstrumentReportOverview
        key={JSON.stringify([academicYear.id, initialMetric, search])}
        institutionId={institutionId}
        academicYear={academicYear}
        instruments={instruments}
        initialMetric={initialMetric}
        initialSearch={search}
      />
    </>
  );
}
