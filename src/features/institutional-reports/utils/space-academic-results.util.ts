import type { QueryParamValue } from "@common/types/query-param.types";

import { ACADEMIC_ENROLLMENT_STATUS_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import type { AcademicEnrollmentStatus } from "@features/course-enrollments/types/academic-enrollment-status.types";
import type { SpaceAcademicResultCategory } from "@features/institutional-reports/types/space-academic-result-category.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";

export function parseSpaceAcademicResultCategory(value?: QueryParamValue): SpaceAcademicResultCategory {
  if (value === "APPROVED" || value === "REGULARIZED") {
    return value;
  }

  return "ALL";
}

export function formatStudyPlanLabel(name: string, versionNumber?: number | null): string {
  if (versionNumber === null || versionNumber === undefined) {
    return name;
  }

  return `${name} (v${versionNumber})`;
}

export function getSpaceAcademicResultsHref(
  filters: SpaceAcademicResultsFiltersValue,
  options: { studyPlanSpaceId?: string; category?: SpaceAcademicResultCategory } = {},
): string {
  const params = new URLSearchParams({ report: "approvals" });

  if (filters.academicYearId) {
    params.set("academicYearId", filters.academicYearId);
  }

  if (filters.trainingPathId) {
    params.set("trainingPathId", filters.trainingPathId);
  }

  if (filters.studyPlanId) {
    params.set("studyPlanId", filters.studyPlanId);
  }

  if (filters.academicLevelId) {
    params.set("academicLevelId", filters.academicLevelId);
  }

  if (options.studyPlanSpaceId) {
    params.set("studyPlanSpaceId", options.studyPlanSpaceId);
  }

  if (options.category && options.category !== "ALL") {
    params.set("category", options.category);
  }

  return `/reports?${params}`;
}

export function getSpaceAcademicResultStatusLabel(status: AcademicEnrollmentStatus): string {
  return ACADEMIC_ENROLLMENT_STATUS_LABELS[status];
}

export function normalizeSpaceSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function getSpaceAcademicResultBadgeVariant(status: AcademicEnrollmentStatus): "success" | "secondary" {
  return status === "PASSED" || status === "PROMOTED" ? "success" : "secondary";
}
