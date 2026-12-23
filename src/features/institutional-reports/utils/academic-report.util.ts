import type { PaginatedResponse } from "@common/types/paginated-response.types";
import type { PaginationParams } from "@common/types/pagination-params.types";
import { isValidUuid } from "@common/utils/uuid.util";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";

export const reportNumberFormatter = new Intl.NumberFormat("es-AR");

export function getReportAcademicYearId({ academicYearId }: ReportSearchParams): string | undefined {
  return isValidUuid(academicYearId) ? academicYearId : undefined;
}

type ReportHrefParams = {
  academicYearId?: string;
  report?: ReportSection;
  instrumentId?: string;
};

export function getReportHref({ academicYearId, report, instrumentId }: ReportHrefParams): string {
  const params = new URLSearchParams();

  for (const [name, value] of Object.entries({ academicYearId, report, instrumentId })) {
    if (value) {
      params.set(name, value);
    }
  }

  return params.size > 0 ? `/reports?${params}` : "/reports";
}

function normalizeReportSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// The report arrives whole; this gives its tables the same search and pages as the rest.
export function paginateReport<T>(
  entries: readonly T[],
  getName: (entry: T) => string,
  search: string,
  { page, size }: PaginationParams,
): PaginatedResponse<T> {
  const term = normalizeReportSearch(search.trim());

  const matches = term ? entries.filter((entry) => normalizeReportSearch(getName(entry)).includes(term)) : entries;

  return {
    items: matches.slice(page * size, (page + 1) * size),
    page,
    size,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / size),
  };
}

// Most students first, as the API already sends the other reports.
export function rankInstruments(instruments: readonly InstrumentEnrollmentCount[]): InstrumentEnrollmentCount[] {
  return [...instruments].sort((a, b) => b.totalStudents - a.totalStudents || a.instrumentName.localeCompare(b.instrumentName, "es-AR"));
}

// Leaves out the space's own name, which the label would take as the plan's.
export function formatApprovedSpacePlan({ studyPlanName, studyPlanVersion, trainingPathName }: ApprovedSpaceCount): string {
  return formatStudyPlanLabel({ studyPlanName, studyPlanVersion, trainingPathName });
}
