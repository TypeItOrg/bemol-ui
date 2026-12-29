import type { PaginatedResponse } from "@common/types/paginated-response.types";
import type { PaginationParams } from "@common/types/pagination-params.types";
import { isValidUuid } from "@common/utils/uuid.util";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";
import type { ReportSection } from "@features/institutional-reports/types/report-section.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";

export const reportNumberFormatter = new Intl.NumberFormat("es-AR");

export function formatReportCount(value: number, singular: string): string {
  return `${reportNumberFormatter.format(value)}\u00a0${singular}${value === 1 ? "" : "s"}`;
}

export function getReportAcademicYearId({ academicYearId }: ReportSearchParams): string | undefined {
  return isValidUuid(academicYearId) ? academicYearId : undefined;
}

type ReportHrefParams = {
  academicYearId?: string;
  report?: ReportSection;
  instrumentId?: string;
  teacherId?: string;
  classPage?: string;
  classSize?: string;
  trainingPathId?: string;
  studyPlanId?: string;
  levelId?: string;
  spaceId?: string;
  category?: SpaceResultCategory;
  filterInstrumentId?: string;
  page?: string;
  size?: string;
  search?: string;
  returnTo?: string;
};

export function getReportHref({
  academicYearId,
  report,
  instrumentId,
  teacherId,
  classPage,
  classSize,
  trainingPathId,
  studyPlanId,
  levelId,
  spaceId,
  category,
  filterInstrumentId,
  page,
  size,
  search,
  returnTo,
}: ReportHrefParams): string {
  const params = new URLSearchParams();

  for (const [name, value] of Object.entries({
    academicYearId,
    report,
    instrumentId,
    teacherId,
    classPage,
    classSize,
    trainingPathId,
    studyPlanId,
    levelId,
    spaceId,
    category,
    filterInstrumentId,
    page,
    size,
    search,
    returnTo,
  })) {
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

// The plan year never starts a line on its own; browsers also need the joiner after the hyphen.
export function keepPlanYear(label: string): string {
  return label.replace(/ - (?=\d{4}\b)/g, "\u00a0-\u2060\u00a0");
}

// Leaves out the space's own name, which the label would take as the plan's.
export function formatApprovedSpacePlan({
  studyPlanName,
  studyPlanVersion,
  trainingPathName,
}: Pick<ApprovedSpaceCount, "studyPlanName" | "studyPlanVersion" | "trainingPathName">): string {
  return keepPlanYear(formatStudyPlanLabel({ studyPlanName, studyPlanVersion, trainingPathName }));
}
