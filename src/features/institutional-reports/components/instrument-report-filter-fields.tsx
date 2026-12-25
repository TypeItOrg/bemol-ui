"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { REPORT_OPERATIONS } from "@features/institutional-reports/constants/report-access.constants";

type ReportOption = { id: string; name: string };

type InstrumentFilterProps = {
  institutionId: string;
  academicYearId: string;
  instrumentId?: string;
  instrumentName?: string;
};

export function InstrumentReportInstrumentFilter({
  institutionId,
  academicYearId,
  instrumentId,
  instrumentName,
}: InstrumentFilterProps): ReactElement {
  const instrumentFilterId = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const operation = REPORT_OPERATIONS.instruments;

  function selectInstrument(id: string | undefined): void {
    navigate({
      instrumentId: id,
      classId: undefined,
      classPage: undefined,
      page: undefined,
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={instrumentFilterId} className="text-foreground text-sm font-medium">
        Instrumento
      </label>
      <AsyncDropdown<ReportOption>
        id={instrumentFilterId}
        value={instrumentId}
        selectedLabel={instrumentName}
        placeholder="Elegir instrumento"
        searchPlaceholder="Buscar instrumento…"
        getItemValue={(item) => item.id}
        getItemLabel={(item) => item.name}
        fetchPage={(input) =>
          fetchAcademicOptionPage<ReportOption>("instruments", AcademicScope.INSTITUTIONAL, institutionId, input, {
            operation,
            academicYearId,
            active: "all",
          })
        }
        queryKey={["report-instrument-options", institutionId, operation, academicYearId]}
        onValueChange={selectInstrument}
        disabled={isPending}
      />
    </div>
  );
}
