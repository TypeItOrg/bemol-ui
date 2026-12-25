import type { PaginatedResponse } from "@common/types/paginated-response.types";

import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { InstrumentReportEnrollment } from "@features/institutional-reports/types/instrument-report-enrollment.types";

export type InstrumentReportDetailData = {
  instrument: InstrumentEnrollmentCount;
  enrollments: PaginatedResponse<InstrumentReportEnrollment>;
  selectedClassLabel: string | null;
};
