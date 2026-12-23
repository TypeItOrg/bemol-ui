"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";

type AcademicYearOption = Pick<AcademicYear, "id" | "year">;

type NamedOption = { id: string; name: string };

export function InstrumentAvailabilityFilters({
  institutionId,
  academicYear,
  trainingPathId,
  trainingPathLabel,
  instrumentFilterId,
  instrumentFilterLabel,
  detailInstrumentId,
}: {
  institutionId: string;
  academicYear: AcademicYearOption;
  trainingPathId?: string;
  trainingPathLabel?: string;
  instrumentFilterId?: string;
  instrumentFilterLabel?: string;
  detailInstrumentId?: string;
}): ReactElement {
  const yearInputId = useId();

  const pathInputId = useId();

  const instrumentInputId = useId();

  const { isPending, navigate } = useDataTableNavigation();

  return (
    <div className={detailInstrumentId ? "grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2" : "grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3"}>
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
          queryKey={["instrument-availability-years", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => String(item.year)}
          onValueChange={(nextAcademicYearId) =>
            navigate({
              report: "instruments",
              academicYearId: nextAcademicYearId,
              trainingPathId,
              instrumentFilterId,
              instrumentId: detailInstrumentId,
              metric: undefined,
              page: undefined,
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
        <AsyncDropdown<NamedOption>
          id={pathInputId}
          value={trainingPathId}
          selectedLabel={trainingPathLabel}
          placeholder="Todos los trayectos"
          clearable
          clearLabel="Limpiar trayecto formativo"
          fetchPage={(input) =>
            fetchAcademicOptionPage<NamedOption>("training-paths", AcademicScope.INSTITUTIONAL, institutionId, input, {
              active: "all",
              operation: "COURSE_ENROLLMENT_READ",
            })
          }
          queryKey={["instrument-availability-paths", institutionId]}
          getItemValue={(item) => item.id}
          getItemLabel={(item) => item.name}
          onValueChange={(nextTrainingPathId) =>
            navigate({
              report: "instruments",
              academicYearId: academicYear.id,
              trainingPathId: nextTrainingPathId || undefined,
              instrumentFilterId,
              instrumentId: detailInstrumentId,
              metric: undefined,
              page: undefined,
            })
          }
          searchPlaceholder="Buscar trayecto…"
          disabled={isPending}
        />
      </div>

      {detailInstrumentId ? null : (
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={instrumentInputId} className="text-foreground text-sm font-medium">
            Instrumento
          </label>
          <AsyncDropdown<NamedOption>
            id={instrumentInputId}
            value={instrumentFilterId}
            selectedLabel={instrumentFilterLabel}
            placeholder="Todos los instrumentos"
            clearable
            clearLabel="Limpiar instrumento"
            fetchPage={(input) =>
              fetchAcademicOptionPage<NamedOption>("instruments", AcademicScope.INSTITUTIONAL, institutionId, input, {
                active: "all",
                operation: "COURSE_ENROLLMENT_READ",
              })
            }
            queryKey={["instrument-availability-instruments", institutionId]}
            getItemValue={(item) => item.id}
            getItemLabel={(item) => item.name}
            onValueChange={(nextInstrumentFilterId) =>
              navigate({
                report: "instruments",
                academicYearId: academicYear.id,
                trainingPathId,
                instrumentFilterId: nextInstrumentFilterId || undefined,
                instrumentId: undefined,
                metric: undefined,
                page: undefined,
              })
            }
            searchPlaceholder="Buscar instrumento…"
            disabled={isPending}
          />
        </div>
      )}
    </div>
  );
}
