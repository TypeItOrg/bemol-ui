"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@common/components/ui/select";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import type { DetailedEnrollmentFiltersValue } from "@features/institutional-reports/types/detailed-enrollment-filters.types";
import type { DetailedEnrollmentLevelOption } from "@features/institutional-reports/types/detailed-enrollment-level-option.types";
import { DETAILED_ENROLLMENT_STATUS_OPTIONS } from "@features/institutional-reports/utils/detailed-enrollment-report.util";

type AcademicYearOption = { id: string; year: number };

type TrainingPathOption = { id: string; name: string };

const ALL_VALUE = "__all__";

export function DetailedEnrollmentFilters({
  institutionId,
  filters,
  labels,
  availableLevels,
}: {
  institutionId: string;
  filters: DetailedEnrollmentFiltersValue;
  labels: { academicYearLabel?: string; trainingPathLabel?: string };
  availableLevels: DetailedEnrollmentLevelOption[];
}): ReactElement {
  const yearId = useId();

  const pathId = useId();

  const levelId = useId();

  const statusId = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const levelDisabled = isPending || availableLevels.length === 0;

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
              operation: "ENROLLMENT_APPLICATION_READ",
            })
          }
          queryKey={["detailed-enrollments-years", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => String(item.year)}
          onValueChange={(academicYearId) =>
            navigate({
              report: "enrollments",
              academicYearId: academicYearId || undefined,
              trainingPathId: filters.trainingPathId,
              academicLevelId: filters.academicLevelId,
              status: filters.status,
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
              operation: "ENROLLMENT_APPLICATION_READ",
            })
          }
          queryKey={["detailed-enrollments-paths", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          onValueChange={(trainingPathId) =>
            navigate({
              report: "enrollments",
              academicYearId: filters.academicYearId,
              trainingPathId: trainingPathId || undefined,
              academicLevelId: undefined,
              status: filters.status,
            })
          }
          searchPlaceholder="Buscar trayecto…"
          disabled={isPending}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={levelId} className="text-foreground text-sm font-medium">
          Nivel
        </label>
        <Select
          value={filters.academicLevelId ?? ALL_VALUE}
          onValueChange={(value) =>
            navigate({
              report: "enrollments",
              academicYearId: filters.academicYearId,
              trainingPathId: filters.trainingPathId,
              academicLevelId: value === ALL_VALUE ? undefined : value,
              status: filters.status,
            })
          }
          disabled={levelDisabled}
        >
          <SelectTrigger id={levelId} className="w-full">
            <SelectValue placeholder={availableLevels.length > 0 ? "Todos los niveles" : "Sin niveles"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>{availableLevels.length > 0 ? "Todos los niveles" : "Sin niveles"}</SelectItem>
            {availableLevels.map((level) => (
              <SelectItem key={level.id} value={level.id}>
                {level.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={statusId} className="text-foreground text-sm font-medium">
          Estado de inscripción
        </label>
        <Select
          value={filters.status ?? ALL_VALUE}
          onValueChange={(value) =>
            navigate({
              report: "enrollments",
              academicYearId: filters.academicYearId,
              trainingPathId: filters.trainingPathId,
              academicLevelId: filters.academicLevelId,
              status: value === ALL_VALUE ? undefined : value,
            })
          }
          disabled={isPending}
        >
          <SelectTrigger id={statusId} className="w-full">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>Todos los estados</SelectItem>
            {DETAILED_ENROLLMENT_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
