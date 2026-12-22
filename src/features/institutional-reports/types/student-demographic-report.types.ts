import type { DemographicCountItem } from "@features/institutional-reports/types/demographic-count-item.types";
import type { DemographicHighlights } from "@features/institutional-reports/types/demographic-highlights.types";
import type { DemographicLevelOption } from "@features/institutional-reports/types/demographic-level-option.types";

export type StudentDemographicReport = {
  academicYear: number;
  referenceDate: string;
  totalUniqueStudents: number;
  highlights: DemographicHighlights;
  byLevel: DemographicCountItem[];
  bySex: DemographicCountItem[];
  byNationality: DemographicCountItem[];
  bySecondaryEducation: DemographicCountItem[];
  byAgeRange: DemographicCountItem[];
  availableLevels: DemographicLevelOption[];
};
