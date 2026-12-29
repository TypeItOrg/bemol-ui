"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { DataTableFilters } from "@common/components/ui/data-table-filters";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import type { AsyncDropdownFetchPageInput } from "@common/types/async-dropdown-fetch-page-input.types";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { parseHttpResponse } from "@common/utils/http-response-error.util";
import { toAsyncDropdownPage } from "@common/utils/to-async-dropdown-page.util";

import { ACADEMIC_ENROLLMENT_STATUS_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import { formatReportOption, REPORT_LEVEL_OPTION_PROPS } from "@features/institutional-reports/utils/report-option.util";
import {
  HISTORY_OPTIONS,
  HISTORY_RESULTS,
  historyOptionFilters,
  historyQuery,
  historyStudentLabel,
  type HistoryFilters,
  type HistoryOption,
  type HistoryOptionKey,
  type HistoryStudent,
} from "@features/institutional-reports/utils/student-history.util";

const optionKeys = Object.keys(HISTORY_OPTIONS) as HistoryOptionKey[];

async function fetchPage<T>({ page, size, search, signal }: AsyncDropdownFetchPageInput, filters: Record<string, string | undefined> = {}) {
  const query = historyQuery({ ...filters, page: String(page), size: String(size), search });

  const response = await fetch(`/api/institutional/reports/student-history/search?${query}`, { cache: "no-store", signal });

  return toAsyncDropdownPage(await parseHttpResponse<PaginatedResponse<T>>(response, "No se pudieron cargar las opciones."));
}

export function StudentHistoryFilters({
  institutionId,
  filters,
  student,
  labels = {},
}: {
  institutionId: string;
  filters: HistoryFilters;
  student?: HistoryStudent;
  labels?: Partial<Record<HistoryOptionKey, string | undefined>>;
}): ReactElement {
  const id = useId();

  const { isPending, navigate } = useDataTableNavigation();

  function selectOption(key: HistoryOptionKey, value: string | undefined): void {
    const updates: HistoryFilters = {};

    for (const downstream of optionKeys.slice(optionKeys.indexOf(key) + 1)) {
      updates[downstream] = undefined;
    }

    navigate({ ...updates, [key]: value, page: undefined });
  }

  return (
    <DataTableFilters
      className="md:items-start"
      selectFilters={
        student
          ? [
              {
                name: "academicStatus",
                label: "Resultado",
                value: filters.academicStatus ?? "ALL",
                defaultValue: "ALL",
                options: [
                  { value: "ALL", label: "Todos los resultados" },
                  ...HISTORY_RESULTS.map((value) => ({ value, label: ACADEMIC_ENROLLMENT_STATUS_LABELS[value] })),
                ],
              },
            ]
          : []
      }
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-student`} className="text-sm font-medium">
          Estudiante
        </label>
        <AsyncDropdown<HistoryStudent>
          id={`${id}-student`}
          value={student?.id}
          selectedLabel={student ? historyStudentLabel(student) : undefined}
          placeholder="Seleccionar estudiante"
          searchPlaceholder="Buscar por nombre o legajo…"
          clearable
          clearLabel="Quitar estudiante"
          getItemValue={(item) => item.id}
          getItemLabel={historyStudentLabel}
          fetchPage={fetchPage<HistoryStudent>}
          queryKey={["student-history-students", institutionId]}
          onValueChange={(studentId) =>
            navigate({
              studentId,
              trainingPathId: undefined,
              studyPlanId: undefined,
              levelId: undefined,
              academicYearId: undefined,
              academicStatus: undefined,
              page: undefined,
            })
          }
          disabled={isPending}
        />
      </div>
      {student
        ? optionKeys.map((key) => {
            const { label, all } = HISTORY_OPTIONS[key];

            const optionFilters = historyOptionFilters(filters, key);

            return (
              <div key={key} className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={`${id}-${key}`} className="text-sm font-medium">
                  {label}
                </label>
                <AsyncDropdown<HistoryOption>
                  id={`${id}-${key}`}
                  value={filters[key]}
                  selectedLabel={labels[key] ? formatReportOption(labels[key]) : undefined}
                  placeholder={all}
                  clearable
                  clearLabel={`Quitar filtro de ${label.toLowerCase()}`}
                  getItemValue={(item) => item.id}
                  getItemLabel={(item) => formatReportOption(item.name)}
                  {...(key === "levelId" ? REPORT_LEVEL_OPTION_PROPS : {})}
                  fetchPage={(input) => fetchPage<HistoryOption>(input, optionFilters)}
                  queryKey={["student-history-options", institutionId, String(historyQuery(optionFilters))]}
                  onValueChange={(value) => selectOption(key, value)}
                  disabled={isPending}
                />
              </div>
            );
          })
        : null}
    </DataTableFilters>
  );
}
