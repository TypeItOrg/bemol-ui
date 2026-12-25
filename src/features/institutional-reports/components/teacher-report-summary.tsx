import type { ReactElement } from "react";

import { parsePaginationQuery } from "@common/utils/pagination-query.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";
import { TeacherReportExportMenu } from "@features/institutional-reports/components/teacher-report-export-menu";
import { TeacherReportTable } from "@features/institutional-reports/components/teacher-report-table";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { fetchTeacherReportSummary } from "@features/institutional-reports/services/teacher-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";

const operation = "REPORT_TEACHERS_READ";

export async function TeacherReportSummary({
  institutionId,
  searchParams,
  academicYear,
}: ReportContentProps & { academicYear: Pick<AcademicYear, "id" | "year"> }): Promise<ReactElement> {
  const pagination = parsePaginationQuery(searchParams);

  const search = pagination.search?.slice(0, 100) ?? "";

  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const filters = { academicYearId: academicYear.id, trainingPathId };

  const [data, path] = await Promise.all([
    fetchTeacherReportSummary(institutionId, filters, pagination),
    trainingPathId
      ? fetchPage<{ id: string; name: string }>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", {
          id: trainingPathId,
          operation,
          size: 1,
        })
      : undefined,
  ]);

  const returnTo = getReportHref({ ...filters, report: "teachers", search, page: String(data.page), size: String(data.size) });

  return (
    <>
      <ReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        operation={operation}
        search={search}
        searchPlaceholder={REPORT_PAGES.teachers.searchPlaceholder}
      >
        <ReportTrainingPathFilter
          institutionId={institutionId}
          trainingPathId={trainingPathId}
          trainingPathName={path?.items[0]?.name}
          operation={operation}
        />
      </ReportFilters>
      <div className="flex justify-end">
        <TeacherReportExportMenu institutionId={institutionId} filters={{ ...filters, search, view: "SUMMARY" }} />
      </div>
      <TeacherReportTable
        data={data}
        hasSearch={Boolean(search || trainingPathId)}
        academicYearId={academicYear.id}
        trainingPathId={trainingPathId}
        returnTo={returnTo}
      />
    </>
  );
}
