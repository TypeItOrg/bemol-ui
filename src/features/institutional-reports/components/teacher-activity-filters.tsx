"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";

type AcademicYearOption = Pick<AcademicYear, "id" | "year">;

type TrainingPathOption = { id: string; name: string };

export function TeacherActivityFilters({
  institutionId,
  academicYear,
  trainingPathId,
  trainingPathLabel,
  teacherId,
}: {
  institutionId: string;
  academicYear: AcademicYearOption;
  trainingPathId?: string;
  trainingPathLabel?: string;
  teacherId?: string;
}): ReactElement {
  const yearInputId = useId();

  const pathInputId = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={yearInputId} className="text-foreground text-sm font-medium">
          Ciclo lectivo
        </label>
        <AsyncDropdown<AcademicYearOption>
          id={yearInputId}
          value={academicYear.id}
          selectedLabel={String(academicYear.year)}
          fetchPage={(input) =>
            fetchAcademicOptionPage<AcademicYearOption>("academic-years", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["teacher-activity-years", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => String(item.year)}
          onValueChange={(nextAcademicYearId) =>
            navigate({
              report: "teachers",
              academicYearId: nextAcademicYearId,
              trainingPathId,
              teacherId,
            })
          }
          searchPlaceholder="Buscar ciclo lectivo…"
          disabled={isPending}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={pathInputId} className="text-foreground text-sm font-medium">
          Trayecto formativo
        </label>
        <AsyncDropdown<TrainingPathOption>
          id={pathInputId}
          value={trainingPathId}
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
          queryKey={["teacher-activity-paths", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          onValueChange={(nextTrainingPathId) =>
            navigate({
              report: "teachers",
              academicYearId: academicYear.id,
              trainingPathId: nextTrainingPathId || undefined,
              teacherId,
            })
          }
          searchPlaceholder="Buscar trayecto…"
          disabled={isPending}
        />
      </div>
    </div>
  );
}
