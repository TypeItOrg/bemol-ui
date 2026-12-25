"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";

type PathOption = { id: string; name: string };

export function ReportTrainingPathFilter({
  institutionId,
  trainingPathId,
  trainingPathName,
  operation,
}: {
  institutionId: string;
  trainingPathId?: string;
  trainingPathName?: string;
  operation: "REPORT_INSTRUMENTS_READ" | "REPORT_TEACHERS_READ" | "REPORT_SPACE_RESULTS_READ" | "REPORT_APPLICATIONS_READ";
}): ReactElement {
  const id = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-foreground text-sm font-medium">
        Trayecto
      </label>
      <AsyncDropdown<PathOption>
        id={id}
        value={trainingPathId}
        selectedLabel={trainingPathName}
        placeholder="Todos los trayectos"
        searchPlaceholder="Buscar trayecto…"
        clearable
        clearLabel="Quitar filtro de trayecto"
        getItemValue={(item) => item.id}
        getItemLabel={(item) => item.name}
        fetchPage={(input) =>
          fetchAcademicOptionPage<PathOption>("training-paths", AcademicScope.INSTITUTIONAL, institutionId, input, { operation, active: "all" })
        }
        queryKey={["report-training-paths", institutionId, operation]}
        onValueChange={(trainingPathId) =>
          navigate({
            trainingPathId,
            filterInstrumentId: undefined,
            page: undefined,
            ...(operation === "REPORT_INSTRUMENTS_READ" ? { classId: undefined, classPage: undefined, returnTo: undefined } : {}),
            ...(operation === "REPORT_SPACE_RESULTS_READ" || operation === "REPORT_APPLICATIONS_READ"
              ? { studyPlanId: undefined, levelId: undefined }
              : {}),
          })
        }
        disabled={isPending}
      />
    </div>
  );
}
