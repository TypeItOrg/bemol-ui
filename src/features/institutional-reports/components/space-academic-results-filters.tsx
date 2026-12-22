"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@common/components/ui/select";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import type { SpaceAcademicResultLevelOption } from "@features/institutional-reports/types/space-academic-result-level-option.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";
import { formatStudyPlanLabel } from "@features/institutional-reports/utils/space-academic-results.util";

type AcademicYearOption = { id: string; year: number };

type TrainingPathOption = { id: string; name: string };

type StudyPlanOption = { id: string; name: string; versionNumber?: number | null; trainingPathName?: string | null };

const ALL_LEVELS_VALUE = "__all__";

export function SpaceAcademicResultsFilters({
  institutionId,
  filters,
  labels,
  availableLevels,
}: {
  institutionId: string;
  filters: SpaceAcademicResultsFiltersValue;
  labels: { academicYearLabel?: string; trainingPathLabel?: string; studyPlanLabel?: string };
  availableLevels: SpaceAcademicResultLevelOption[];
}): ReactElement {
  const yearId = useId();

  const pathId = useId();

  const planId = useId();

  const levelId = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const hasPlanSelected = Boolean(filters.studyPlanId);

  const levelDisabled = isPending || !hasPlanSelected || availableLevels.length === 0;

  let levelPlaceholder = "Todos los niveles";

  if (!hasPlanSelected) {
    levelPlaceholder = "Seleccioná un plan";
  } else if (availableLevels.length === 0) {
    levelPlaceholder = "Sin niveles";
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={yearId} className="text-foreground text-sm font-medium">
          Ciclo lectivo
        </label>
        <AsyncDropdown<AcademicYearOption>
          id={yearId}
          value={filters.academicYearId}
          selectedLabel={labels.academicYearLabel}
          placeholder="Todos los ciclos"
          clearable
          clearLabel="Limpiar ciclo lectivo"
          fetchPage={(input) =>
            fetchAcademicOptionPage<AcademicYearOption>("academic-years", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["space-results-years", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => String(item.year)}
          onValueChange={(academicYearId) =>
            navigate({
              report: "approvals",
              academicYearId: academicYearId || undefined,
              studyPlanSpaceId: undefined,
              category: undefined,
            })
          }
          searchPlaceholder="Buscar ciclo lectivo…"
          disabled={isPending}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={pathId} className="text-foreground text-sm font-medium">
          Trayecto formativo
        </label>
        <AsyncDropdown<TrainingPathOption>
          id={pathId}
          value={filters.trainingPathId}
          selectedLabel={labels.trainingPathLabel}
          placeholder="Todos los trayectos"
          clearable
          clearLabel="Limpiar trayecto formativo"
          fetchPage={(input) =>
            fetchAcademicOptionPage<TrainingPathOption>("training-paths", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["space-results-paths", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          onValueChange={(trainingPathId) =>
            navigate({
              report: "approvals",
              trainingPathId: trainingPathId || undefined,
              studyPlanId: undefined,
              academicLevelId: undefined,
              studyPlanSpaceId: undefined,
              category: undefined,
            })
          }
          searchPlaceholder="Buscar trayecto…"
          disabled={isPending}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={planId} className="text-foreground text-sm font-medium">
          Plan de estudios
        </label>
        <AsyncDropdown<StudyPlanOption>
          id={planId}
          value={filters.studyPlanId}
          selectedLabel={labels.studyPlanLabel}
          placeholder="Todos los planes"
          clearable
          clearLabel="Limpiar plan de estudios"
          fetchPage={(input) =>
            fetchAcademicOptionPage<StudyPlanOption>("study-plans", AcademicScope.INSTITUTIONAL, institutionId, input, {
              trainingPathId: filters.trainingPathId,
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["space-results-plans", institutionId, filters.trainingPathId ?? "all"]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => formatStudyPlanLabel(item.name, item.versionNumber)}
          getItemDescription={(item) => item.trainingPathName ?? undefined}
          onValueChange={(studyPlanId) =>
            navigate({
              report: "approvals",
              studyPlanId: studyPlanId || undefined,
              academicLevelId: undefined,
              studyPlanSpaceId: undefined,
              category: undefined,
            })
          }
          searchPlaceholder="Buscar plan de estudios…"
          disabled={isPending}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={levelId} className="text-foreground text-sm font-medium">
          Nivel
        </label>
        <Select
          value={filters.academicLevelId ?? ALL_LEVELS_VALUE}
          onValueChange={(value) =>
            navigate({
              report: "approvals",
              academicLevelId: value === ALL_LEVELS_VALUE ? undefined : value,
              studyPlanSpaceId: undefined,
              category: undefined,
            })
          }
          disabled={levelDisabled}
        >
          <SelectTrigger id={levelId} className="w-full">
            <SelectValue placeholder={levelPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_LEVELS_VALUE}>{levelPlaceholder}</SelectItem>
            {availableLevels.map((level) => (
              <SelectItem key={level.id} value={level.id}>
                {level.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
