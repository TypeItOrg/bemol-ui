import type { QueryParamValue } from "@common/types/query-param.types";

import type { CourseEnrollmentSearchParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";

export type ReportSearchParams = CourseEnrollmentSearchParams & {
  academicYearId?: QueryParamValue;
  instrumentId?: QueryParamValue;
  teacherId?: QueryParamValue;
  studentId?: QueryParamValue;
  classId?: QueryParamValue;
  classPage?: QueryParamValue;
  classSize?: QueryParamValue;
  trainingPathId?: QueryParamValue;
  levelId?: QueryParamValue;
  studyPlanId?: QueryParamValue;
  spaceId?: QueryParamValue;
  category?: QueryParamValue;
  applicationStatus?: QueryParamValue;
  ageRanges?: QueryParamValue;
  startDate?: QueryParamValue;
  endDate?: QueryParamValue;
  filterInstrumentId?: QueryParamValue;
  report?: QueryParamValue;
  returnTo?: QueryParamValue;
};
