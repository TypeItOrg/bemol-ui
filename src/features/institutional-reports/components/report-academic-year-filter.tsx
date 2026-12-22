"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";

type AcademicYearOption = Pick<AcademicYear, "id" | "year">;

export function ReportAcademicYearFilter({ institutionId, academicYear }: { institutionId: string; academicYear: AcademicYearOption }): ReactElement {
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
            operation: "COURSE_ENROLLMENT_READ",
          })
        }
        queryKey={["report-academic-years", institutionId]}
        getItemValue={(item) => item.id}
        getItemLabel={(item) => String(item.year)}
        onValueChange={(academicYearId) => navigate({ academicYearId, page: undefined })}
        searchPlaceholder="Buscar ciclo lectivo…"
        disabled={isPending}
      />
    </div>
  );
}
