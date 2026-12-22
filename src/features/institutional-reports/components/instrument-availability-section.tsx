import type { ReactElement } from "react";

import { Music2Icon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { InstrumentAvailabilityDetailView } from "@features/institutional-reports/components/instrument-availability-detail";
import { InstrumentAvailabilityFilters } from "@features/institutional-reports/components/instrument-availability-filters";
import { InstrumentAvailabilityOverview } from "@features/institutional-reports/components/instrument-availability-overview";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import {
  fetchInstrumentAvailabilityDetail,
  fetchInstrumentAvailabilityFilterLabels,
  fetchInstrumentAvailabilityReport,
} from "@features/institutional-reports/services/instrument-availability-report.service";

export async function InstrumentAvailabilitySection({
  institutionId,
  academicYear,
  trainingPathId,
  instrumentFilterId,
  detailInstrumentId,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  trainingPathId?: string;
  instrumentFilterId?: string;
  detailInstrumentId?: string;
}): Promise<ReactElement> {
  const filters = {
    academicYearId: academicYear.id,
    trainingPathId,
    instrumentId: instrumentFilterId,
  };

  const labels = await fetchInstrumentAvailabilityFilterLabels(institutionId, {
    trainingPathId,
    instrumentId: instrumentFilterId,
  });

  if (detailInstrumentId) {
    const detail = await fetchInstrumentAvailabilityDetail(institutionId, detailInstrumentId, {
      academicYearId: academicYear.id,
      trainingPathId,
    });

    if (detail) {
      return (
        <InstrumentAvailabilityDetailView
          institutionId={institutionId}
          academicYear={academicYear}
          filters={filters}
          trainingPathLabel={labels.trainingPathLabel}
          detail={detail}
        />
      );
    }
  }

  const report = await fetchInstrumentAvailabilityReport(institutionId, filters);

  const reportKey = JSON.stringify([academicYear.id, trainingPathId ?? "", instrumentFilterId ?? ""]);

  return (
    <>
      <ReportBackToDashboard academicYearId={academicYear.id} />
      <SectionHeader
        icon={Music2Icon}
        title="Estudiantes y disponibilidad por instrumento"
        description="Distribución de estudiantes únicos, docentes, horarios ocupados y vacantes y cupos disponibles por instrumento."
        descriptionBreakpoint="sm"
      />
      <InstrumentAvailabilityFilters
        institutionId={institutionId}
        academicYear={academicYear}
        trainingPathId={trainingPathId}
        trainingPathLabel={labels.trainingPathLabel}
        instrumentFilterId={instrumentFilterId}
        instrumentFilterLabel={labels.instrumentLabel}
      />
      <InstrumentAvailabilityOverview key={reportKey} report={report} filters={filters} />
    </>
  );
}
