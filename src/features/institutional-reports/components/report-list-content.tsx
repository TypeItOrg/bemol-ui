import type { ReactElement } from "react";

import { parsePaginationQuery } from "@common/utils/pagination-query.util";

import { ApprovalReportTable } from "@features/institutional-reports/components/approval-report-table";
import { InstrumentReportTable } from "@features/institutional-reports/components/instrument-report-table";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportWithoutYears } from "@features/institutional-reports/components/report-without-years";
import { TeacherReportTable } from "@features/institutional-reports/components/teacher-report-table";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import {
  fetchInstitutionalAcademicReport,
  fetchInstrumentEnrollmentCounts,
  fetchReportAcademicYear,
} from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";
import { getReportAcademicYearId, paginateReport, rankInstruments } from "@features/institutional-reports/utils/academic-report.util";

export async function ReportListContent({
  institutionId,
  searchParams,
  section,
}: ReportContentProps & { section: ReportSection }): Promise<ReactElement> {
  const academicYear = await fetchReportAcademicYear(institutionId, getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return <ReportWithoutYears />;
  }

  const { search = "", ...pagination } = parsePaginationQuery(searchParams);

  const hasSearch = search !== "";

  let table: ReactElement;

  if (section === "instruments") {
    const instruments = await fetchInstrumentEnrollmentCounts(institutionId, academicYear.id);

    const data = paginateReport(rankInstruments(instruments), (instrument) => instrument.instrumentName, search, pagination);

    table = <InstrumentReportTable academicYearId={academicYear.id} data={data} hasSearch={hasSearch} />;
  } else {
    const { teachers, approvedSpaces } = await fetchInstitutionalAcademicReport(institutionId, academicYear.id);

    table =
      section === "teachers" ? (
        <TeacherReportTable
          data={paginateReport(teachers, ({ firstName, lastName }) => `${firstName} ${lastName}`, search, pagination)}
          hasSearch={hasSearch}
        />
      ) : (
        <ApprovalReportTable data={paginateReport(approvedSpaces, ({ name }) => name, search, pagination)} hasSearch={hasSearch} />
      );
  }

  return (
    <>
      <ReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        search={search}
        searchPlaceholder={REPORT_PAGES[section].searchPlaceholder}
      />
      {table}
    </>
  );
}
