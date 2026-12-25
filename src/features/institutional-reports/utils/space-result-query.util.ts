import { isValidUuid } from "@common/utils/uuid.util";

import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";

export const SPACE_RESULT_FILTERS = ["academicYearId", "trainingPathId", "studyPlanId", "levelId", "spaceId", "category", "search"] as const;

export function getSpaceResultFilters(academicYearId: string, params: ReportSearchParams) {
  const { trainingPathId, studyPlanId, levelId } = params;

  return {
    academicYearId,
    trainingPathId: isValidUuid(trainingPathId) ? trainingPathId : undefined,
    studyPlanId: isValidUuid(studyPlanId) ? studyPlanId : undefined,
    levelId: isValidUuid(levelId) ? levelId : undefined,
  };
}

export function getSpaceResultCategory(value: unknown): SpaceResultCategory | undefined {
  return value === "APPROVED" || value === "REGULARIZED" ? value : undefined;
}

export function getSpaceResultQuery(input: Record<string, string | undefined>): URLSearchParams {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(input)) {
    if (value) {
      query.set(key, value);
    }
  }

  return query;
}
