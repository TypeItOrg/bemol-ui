import type { QueryParamValue } from "@common/types/query-param.types";

import type { CourseEnrollmentSearchParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";

export type ReportSearchParams = CourseEnrollmentSearchParams & {
  academicYearId?: QueryParamValue;
  trainingPathId?: QueryParamValue;
  teacherId?: QueryParamValue;
  instrumentId?: QueryParamValue;
  report?: QueryParamValue;
};
