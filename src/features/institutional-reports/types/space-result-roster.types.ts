import type { PaginatedResponse } from "@common/types/paginated-response.types";

import type { AcademicEnrollmentStatus } from "@features/course-enrollments/types/academic-enrollment-status.types";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";

export type SpaceResultRoster = {
  space: ApprovedSpaceCount;
  category: SpaceResultCategory;
  students: PaginatedResponse<{ id: string; firstName: string; lastName: string; academicStatus: AcademicEnrollmentStatus }>;
};
