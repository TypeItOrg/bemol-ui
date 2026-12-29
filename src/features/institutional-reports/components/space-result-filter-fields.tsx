"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";
import { formatReportOption, REPORT_LEVEL_OPTION_PROPS } from "@features/institutional-reports/utils/report-option.util";
import { getSpaceResultQuery } from "@features/institutional-reports/utils/space-result-query.util";

type Option = { id: string; name: string };
type PlanOption = Option & { trainingPathName?: string; versionNumber?: number };

export function SpaceResultFilterFields({
  institutionId,
  academicYearId,
  trainingPathId,
  studyPlanId,
  levelId,
  pathName,
  planName,
  levelName,
}: {
  institutionId: string;
  academicYearId: string;
  trainingPathId?: string;
  studyPlanId?: string;
  levelId?: string;
  pathName?: string;
  planName?: string;
  levelName?: string;
}): ReactElement {
  const planField = useId();

  const levelField = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <>
      <ReportTrainingPathFilter
        institutionId={institutionId}
        trainingPathId={trainingPathId}
        trainingPathName={pathName}
        operation="REPORT_SPACE_RESULTS_READ"
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={planField} className="text-sm font-medium">
          Plan de estudios
        </label>
        <AsyncDropdown<PlanOption>
          id={planField}
          value={studyPlanId}
          selectedLabel={planName}
          placeholder="Todos los planes"
          searchPlaceholder="Buscar plan…"
          clearable
          clearLabel="Quitar filtro de plan"
          getItemValue={(item) => item.id}
          getItemLabel={formatStudyPlanLabel}
          fetchPage={(input) =>
            fetchAcademicOptionPage<PlanOption>("study-plans", AcademicScope.INSTITUTIONAL, institutionId, input, {
              operation: "REPORT_SPACE_RESULTS_READ",
              trainingPathId,
              published: true,
            })
          }
          queryKey={["space-result-plans", institutionId, trainingPathId]}
          onValueChange={(studyPlanId) => navigate({ studyPlanId, levelId: undefined, page: undefined })}
          disabled={isPending}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={levelField} className="text-sm font-medium">
          Nivel
        </label>
        <AsyncDropdown<Option>
          id={levelField}
          value={levelId}
          selectedLabel={levelName ? formatReportOption(levelName) : undefined}
          placeholder="Todos los niveles"
          searchPlaceholder="Buscar nivel…"
          clearable
          clearLabel="Quitar filtro de nivel"
          {...REPORT_LEVEL_OPTION_PROPS}
          queryKey={["space-result-levels", institutionId, academicYearId, trainingPathId, studyPlanId]}
          onValueChange={(levelId) => navigate({ levelId, page: undefined })}
          disabled={isPending}
          fetchPage={async ({ page, size, search, signal }) => {
            const query = getSpaceResultQuery({ academicYearId, trainingPathId, studyPlanId, page: String(page), size: String(size), search });

            const response = await fetch(`/api/institutional/reports/space-results/levels?${query}`, { cache: "no-store", signal });

            const data = await parseHttpResponse<PaginatedResponse<Option>>(response, "No se pudieron cargar los niveles.");

            return { items: data.items, nextPage: data.page + 1 < data.totalPages ? data.page + 1 : null };
          }}
        />
      </div>
    </>
  );
}
