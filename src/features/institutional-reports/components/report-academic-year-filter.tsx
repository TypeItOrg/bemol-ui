"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import type { CycleReportOperation } from "@features/institutional-reports/types/report-operation.types";

type AcademicYearOption = Pick<AcademicYear, "id" | "year">;

export function ReportAcademicYearFilter({
  institutionId,
  academicYear,
  operation,
}: {
  institutionId: string;
  academicYear: AcademicYearOption;
  operation: CycleReportOperation;
}): ReactElement {
  const id = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-foreground text-sm font-medium"
        // A label click would press the trigger and open the list; only focus it.
        onClick={(event) => {
          event.preventDefault();
          document.getElementById(id)?.focus();
        }}
      >
        Ciclo lectivo
      </label>
      <AsyncDropdown<AcademicYearOption>
        id={id}
        value={academicYear.id}
        selectedLabel={String(academicYear.year)}
        fetchPage={(input) =>
          fetchAcademicOptionPage<AcademicYearOption>("academic-years", AcademicScope.INSTITUTIONAL, institutionId, input, {
            active: "all",
            operation,
          })
        }
        queryKey={["report-academic-years", institutionId, operation]}
        getItemValue={(item) => item.id}
        getItemLabel={(item) => String(item.year)}
        onValueChange={(academicYearId) =>
          navigate({
            academicYearId,
            page: undefined,
            filterInstrumentId: undefined,
            classId: undefined,
            classPage: undefined,
            classSize: undefined,
            status: undefined,
            academicStatus: undefined,
            returnTo: undefined,
            ...(operation === "REPORT_SPACE_RESULTS_READ" ? { levelId: undefined, spaceId: undefined, category: undefined } : {}),
            ...(operation === "REPORT_APPLICATIONS_READ" ? { levelId: undefined } : {}),
            ...(operation === "REPORT_DEMOGRAPHICS_READ" ? { levelId: undefined, startDate: undefined, endDate: undefined } : {}),
          })
        }
        searchPlaceholder="Buscar ciclo lectivo…"
        disabled={isPending}
      />
    </div>
  );
}
