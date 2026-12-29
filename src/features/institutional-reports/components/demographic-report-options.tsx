"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { formatReportOption, REPORT_LEVEL_OPTION_PROPS } from "@features/institutional-reports/utils/report-option.util";

type Option = { id: string; name: string };

export function DemographicReportOptions({
  institutionId,
  academicYearId,
  trainingPathId,
  pathName,
  levelId,
  levelName,
}: {
  institutionId: string;
  academicYearId: string;
  trainingPathId?: string;
  pathName?: string;
  levelId?: string;
  levelName?: string;
}): ReactElement {
  const pathField = useId();

  const levelField = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={pathField} className="text-sm font-medium">
          Trayecto
        </label>
        <AsyncDropdown<Option>
          id={pathField}
          value={trainingPathId}
          selectedLabel={pathName}
          placeholder="Todos los trayectos"
          clearable
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          fetchPage={(input) =>
            fetchAcademicOptionPage<Option>("training-paths", AcademicScope.INSTITUTIONAL, institutionId, input, {
              operation: "REPORT_DEMOGRAPHICS_READ",
              active: "all",
            })
          }
          queryKey={["demographic-paths", institutionId]}
          onValueChange={(id) => navigate({ trainingPathId: id, levelId: undefined })}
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
          clearable
          {...REPORT_LEVEL_OPTION_PROPS}
          queryKey={["demographic-levels", institutionId, academicYearId, trainingPathId]}
          onValueChange={(id) => navigate({ levelId: id })}
          disabled={isPending}
          fetchPage={async ({ page, size, search, signal }) => {
            const query = new URLSearchParams({ options: "levels", academicYearId, page: String(page), size: String(size), search });

            if (trainingPathId) {
              query.set("trainingPathId", trainingPathId);
            }

            const response = await fetch(`/api/institutional/reports/demographics?${query}`, { cache: "no-store", signal });

            const data = await parseHttpResponse<PaginatedResponse<Option>>(response, "No se pudieron cargar los niveles.");

            return { items: data.items, nextPage: data.page + 1 < data.totalPages ? data.page + 1 : null };
          }}
        />
      </div>
    </>
  );
}
