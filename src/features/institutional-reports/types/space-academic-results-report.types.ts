import type { SpaceAcademicResultLevelOption } from "@features/institutional-reports/types/space-academic-result-level-option.types";
import type { SpaceAcademicResultSummary } from "@features/institutional-reports/types/space-academic-result-summary.types";

export type SpaceAcademicResultsReport = {
  approvedTotal: number;
  regularizedTotal: number;
  spaces: SpaceAcademicResultSummary[];
  availableLevels: SpaceAcademicResultLevelOption[];
};
