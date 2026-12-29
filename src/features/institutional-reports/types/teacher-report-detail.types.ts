import type { PaginatedResponse } from "@common/types/paginated-response.types";

import type { InstrumentReportEnrollment } from "@features/institutional-reports/types/instrument-report-enrollment.types";
import type { ReportSelectedClass } from "@features/institutional-reports/types/report-selected-class.types";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";

export type TeacherReportDetail = {
  teacher: TeacherStudentCount;
  enrollments: PaginatedResponse<InstrumentReportEnrollment>;
  selectedClass: ReportSelectedClass | null;
};
