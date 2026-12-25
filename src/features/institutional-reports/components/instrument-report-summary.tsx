import type { ReactElement } from "react";

import { parsePaginationQuery } from "@common/utils/pagination-query.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { InstrumentReportExportMenu } from "@features/institutional-reports/components/instrument-report-export-menu";
import { InstrumentReportTable } from "@features/institutional-reports/components/instrument-report-table";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";
import { REPORT_OPERATIONS } from "@features/institutional-reports/constants/report-access.constants";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { fetchInstrumentReportSummary } from "@features/institutional-reports/services/instrument-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";

export async function InstrumentReportSummary({
  institutionId,
  academicYear,
  searchParams,
}: ReportContentProps & { academicYear: Pick<AcademicYear, "id" | "year"> }): Promise<ReactElement> {
  const operation = REPORT_OPERATIONS.instruments;

  const pagination = parsePaginationQuery(searchParams);

  const search = pagination.search ?? "";

  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const filterInstrumentId = isValidUuid(searchParams.filterInstrumentId) ? searchParams.filterInstrumentId : undefined;

  const [data, pathOptions] = await Promise.all([
    fetchInstrumentReportSummary(institutionId, academicYear.id, pagination, trainingPathId, filterInstrumentId),
    trainingPathId
      ? fetchPage<{ id: string; name: string }>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", {
          id: trainingPathId,
          operation,
          size: 1,
        })
      : undefined,
  ]);

  return (
    <>
      <ReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        operation={operation}
        search={search}
        searchPlaceholder={REPORT_PAGES.instruments.searchPlaceholder}
      >
        <ReportTrainingPathFilter
          institutionId={institutionId}
          trainingPathId={trainingPathId}
          trainingPathName={pathOptions?.items[0]?.name}
          operation={operation}
        />
      </ReportFilters>
      <div className="flex justify-end">
        <InstrumentReportExportMenu
          institutionId={institutionId}
          filters={{ view: "SUMMARY", academicYearId: academicYear.id, trainingPathId, instrumentId: filterInstrumentId, search }}
        />
      </div>
      <InstrumentReportTable
        academicYearId={academicYear.id}
        data={data}
        hasSearch={Boolean(search)}
        search={search}
        trainingPathId={trainingPathId}
        filterInstrumentId={filterInstrumentId}
      />
    </>
  );
}
