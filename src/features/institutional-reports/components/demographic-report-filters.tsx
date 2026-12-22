"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { Input } from "@common/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@common/components/ui/select";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import type { DemographicLevelOption } from "@features/institutional-reports/types/demographic-level-option.types";
import type { StudentDemographicFiltersValue } from "@features/institutional-reports/types/student-demographic-filters.types";

type AcademicYearOption = Pick<AcademicYear, "id" | "year">;

type TrainingPathOption = { id: string; name: string };

const ALL_VALUE = "__all__";

export function DemographicReportFilters({
  institutionId,
  academicYear,
  filters,
  trainingPathLabel,
  availableLevels,
  effectiveReferenceDate,
}: {
  institutionId: string;
  academicYear: AcademicYearOption;
  filters: StudentDemographicFiltersValue;
  trainingPathLabel?: string;
  availableLevels: DemographicLevelOption[];
  effectiveReferenceDate: string;
}): ReactElement {
  const yearId = useId();

  const pathId = useId();

  const levelId = useId();

  const dateId = useId();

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
          value={academicYear.id}
          selectedLabel={String(academicYear.year)}
          fetchPage={(input) =>
            fetchAcademicOptionPage<AcademicYearOption>("academic-years", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["demographics-years", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => String(item.year)}
          onValueChange={(nextAcademicYearId) =>
            navigate({
              report: "demographics",
              academicYearId: nextAcademicYearId,
              trainingPathId: filters.trainingPathId,
              academicLevelId: filters.academicLevelId,
              referenceDate: filters.referenceDate,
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
          selectedLabel={trainingPathLabel}
          placeholder="Todos los trayectos"
          clearable
          clearLabel="Limpiar trayecto formativo"
          fetchPage={(input) =>
            fetchAcademicOptionPage<TrainingPathOption>("training-paths", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["demographics-paths", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          onValueChange={(nextTrainingPathId) =>
            navigate({
              report: "demographics",
              academicYearId: academicYear.id,
              trainingPathId: nextTrainingPathId || undefined,
              academicLevelId: undefined,
              referenceDate: filters.referenceDate,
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
              report: "demographics",
              academicYearId: academicYear.id,
              trainingPathId: filters.trainingPathId,
              academicLevelId: value === ALL_VALUE ? undefined : value,
              referenceDate: filters.referenceDate,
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
        <label htmlFor={dateId} className="text-foreground text-sm font-medium">
          Fecha de referencia (edad)
        </label>
        <Input
          id={dateId}
          type="date"
          value={filters.referenceDate ?? effectiveReferenceDate}
          onChange={(event) =>
            navigate({
              report: "demographics",
              academicYearId: academicYear.id,
              trainingPathId: filters.trainingPathId,
              academicLevelId: filters.academicLevelId,
              referenceDate: event.target.value || undefined,
            })
          }
          disabled={isPending}
        />
      </div>
    </div>
  );
}
