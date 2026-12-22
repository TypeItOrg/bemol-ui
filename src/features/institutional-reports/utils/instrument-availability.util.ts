import { COURSE_DAY_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import type { InstrumentAvailabilityFiltersValue } from "@features/institutional-reports/types/instrument-availability-filters.types";
import type { InstrumentAvailabilitySlot } from "@features/institutional-reports/types/instrument-availability-slot.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";

export function getInstrumentAvailabilityHref(filters: InstrumentAvailabilityFiltersValue, detailInstrumentId?: string): string {
  const params = new URLSearchParams({
    report: "instruments",
    academicYearId: filters.academicYearId,
  });

  if (filters.trainingPathId) {
    params.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.instrumentId) {
    params.set("instrumentFilterId", filters.instrumentId);
  }

  if (detailInstrumentId) {
    params.set("instrumentId", detailInstrumentId);
  }

  return `/reports?${params}`;
}

export function formatInstrumentSlotTime(slot: InstrumentAvailabilitySlot): string {
  const day = COURSE_DAY_LABELS[slot.dayOfWeek] ?? slot.dayOfWeek;

  const start = slot.startTime.slice(0, 5);

  const end = slot.endTime.slice(0, 5);

  return `${day} ${start} - ${end}`;
}

export function formatCapacitySummary(totalCapacity: number | null, occupiedCapacity: number, remainingCapacity: number | null): string {
  if (totalCapacity === null || remainingCapacity === null) {
    return "Sin cupo definido";
  }

  return `${reportNumberFormatter.format(occupiedCapacity)} / ${reportNumberFormatter.format(totalCapacity)} (${reportNumberFormatter.format(remainingCapacity)} disp.)`;
}
