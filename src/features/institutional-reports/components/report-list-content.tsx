import type { ReactElement } from "react";

import { ApplicationReportContent } from "@features/institutional-reports/components/application-report-content";
import { DemographicReportContent } from "@features/institutional-reports/components/demographic-report-content";
import { InstrumentReportSummary } from "@features/institutional-reports/components/instrument-report-summary";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import { ReportWithoutYears } from "@features/institutional-reports/components/report-without-years";
import { SpaceResultSummary } from "@features/institutional-reports/components/space-result-summary";
import { StudentHistoryContent } from "@features/institutional-reports/components/student-history-content";
import { TeacherReportSummary } from "@features/institutional-reports/components/teacher-report-summary";
import { REPORT_OPERATIONS } from "@features/institutional-reports/constants/report-access.constants";
import { fetchReportAcademicYear } from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";
import { getReportAcademicYearId } from "@features/institutional-reports/utils/academic-report.util";

export async function ReportListContent({
  institutionId,
  searchParams,
  section,
}: ReportContentProps & { section: ReportSection }): Promise<ReactElement> {
  if (section === "student-history") {
    return StudentHistoryContent({ institutionId, searchParams });
  }

  const operation = REPORT_OPERATIONS[section];

  const academicYear = await fetchReportAcademicYear(institutionId, operation, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return searchParams.academicYearId ? (
      <ReportUnavailable description="El ciclo seleccionado no está disponible para este reporte." />
    ) : (
      <ReportWithoutYears />
    );
  }

  if (section === "instruments") {
    return InstrumentReportSummary({ institutionId, academicYear, searchParams });
  }

  if (section === "applications") {
    return ApplicationReportContent({ institutionId, academicYear, searchParams });
  }

  if (section === "demographics") {
    return DemographicReportContent({ institutionId, academicYear, searchParams });
  }

  if (section === "teachers") {
    return TeacherReportSummary({ institutionId, academicYear, searchParams });
  }

  return SpaceResultSummary({ institutionId, academicYear, searchParams });
}
