import type { ReactElement } from "react";

import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { ApprovalReportTable } from "@features/institutional-reports/components/approval-report-table";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { SpaceResultFilterFields } from "@features/institutional-reports/components/space-result-filter-fields";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { fetchSpaceResultReport, fetchSpaceResultSummary } from "@features/institutional-reports/services/space-result-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { getSpaceResultFilters, getSpaceResultQuery } from "@features/institutional-reports/utils/space-result-query.util";

const operation = "REPORT_SPACE_RESULTS_READ";
type Option = { id: string; name: string };
type PlanOption = Option & { trainingPathName?: string; versionNumber?: number };

export async function SpaceResultSummary({
  institutionId,
  academicYear,
  searchParams,
}: ReportContentProps & { academicYear: Pick<AcademicYear, "id" | "year"> }): Promise<ReactElement> {
  const pagination = parsePaginationQuery(searchParams);

  const search = pagination.search?.slice(0, 100) ?? "";

  const filters = getSpaceResultFilters(academicYear.id, searchParams);

  const { trainingPathId, studyPlanId, levelId } = filters;

  const [data, path, plan, level] = await Promise.all([
    fetchSpaceResultSummary(institutionId, filters, pagination),
    trainingPathId
      ? fetchPage<Option>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", { operation, id: trainingPathId, size: 1 })
      : undefined,
    studyPlanId
      ? fetchPage<PlanOption>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/study-plans", {
          operation,
          id: studyPlanId,
          trainingPathId,
          size: 1,
        })
      : undefined,
    levelId ? fetchSpaceResultReport<PaginatedResponse<Option>>(institutionId, "/levels", { ...filters, size: "1" }) : undefined,
  ]);

  const selectedPlan = plan?.items[0];

  const returnTo = getReportHref({ ...filters, report: "approvals", page: String(data.page), size: String(data.size), search });

  const exportHref = `/api/institutional/reports/space-results/export?${getSpaceResultQuery({ ...filters, search })}`;

  return (
    <>
      <ReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        operation={operation}
        search={search}
        searchPlaceholder={REPORT_PAGES.approvals.searchPlaceholder}
      >
        <SpaceResultFilterFields
          institutionId={institutionId}
          {...filters}
          pathName={path?.items[0]?.name}
          planName={selectedPlan ? formatStudyPlanLabel(selectedPlan) : undefined}
          levelName={level?.items[0]?.name}
        />
      </ReportFilters>
      <div className="flex justify-end">
        <ReportExportMenu href={exportHref} institutionId={institutionId} />
      </div>
      <ApprovalReportTable
        data={data}
        hasSearch={Boolean(search || trainingPathId || studyPlanId || levelId)}
        filters={filters}
        returnTo={returnTo}
      />
    </>
  );
}
