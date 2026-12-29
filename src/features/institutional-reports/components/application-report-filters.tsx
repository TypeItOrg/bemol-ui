"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { DataTableFilterSelect } from "@common/components/ui/data-table-filter-select";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";
import { toAsyncDropdownPage } from "@common/utils/to-async-dropdown-page.util";

import { getEnrollmentApplicationStatusLabel } from "@features/enrollment-applications/utils/enrollment-application-status.util";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";
import { APPLICATION_REPORT_STATUSES, applicationReportQuery } from "@features/institutional-reports/utils/application-report-query.util";
import { formatReportOption, REPORT_LEVEL_OPTION_PROPS } from "@features/institutional-reports/utils/report-option.util";

export function ApplicationReportFilters({
  institutionId,
  academicYearId,
  trainingPathId,
  trainingPathName,
  levelId,
  levelName,
  applicationStatus,
}: {
  institutionId: string;
  academicYearId: string;
  trainingPathId?: string;
  trainingPathName?: string;
  levelId?: string;
  levelName?: string;
  applicationStatus?: string;
}): ReactElement {
  const id = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const filters = { academicYearId, trainingPathId, applicationStatus };

  return (
    <>
      <ReportTrainingPathFilter
        institutionId={institutionId}
        trainingPathId={trainingPathId}
        trainingPathName={trainingPathName}
        operation="REPORT_APPLICATIONS_READ"
      />
      <DataTableFilterSelect
        filter={{
          name: "applicationStatus",
          label: "Estado",
          value: applicationStatus ?? "ALL",
          defaultValue: "ALL",
          options: [
            { value: "ALL", label: "Todos los estados" },
            ...APPLICATION_REPORT_STATUSES.map((value) => ({ value, label: getEnrollmentApplicationStatusLabel(value) })),
          ],
        }}
        onValueChange={(status) => navigate({ applicationStatus: status === "ALL" ? undefined : status, levelId: undefined, page: undefined })}
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          Nivel
        </label>
        <AsyncDropdown<{ id: string; name: string }>
          id={id}
          value={levelId}
          selectedLabel={levelName ? formatReportOption(levelName) : undefined}
          placeholder="Todos los niveles"
          clearable
          clearLabel="Quitar filtro de nivel"
          disabled={isPending}
          {...REPORT_LEVEL_OPTION_PROPS}
          queryKey={["application-report-levels", institutionId, academicYearId, trainingPathId, applicationStatus]}
          onValueChange={(value) => navigate({ levelId: value, page: undefined })}
          fetchPage={async ({ page, size, search, signal }) => {
            const query = applicationReportQuery({ ...filters, page: String(page), size: String(size), search });

            const response = await fetch(`/api/institutional/reports/applications/levels?${query}`, { cache: "no-store", signal });

            return toAsyncDropdownPage(
              await parseHttpResponse<PaginatedResponse<{ id: string; name: string }>>(response, "No se pudieron cargar los niveles."),
            );
          }}
        />
      </div>
    </>
  );
}
