import type { ReactElement } from "react";

import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { getTeacherReportQuery } from "@features/institutional-reports/utils/teacher-report-query.util";

export function TeacherReportExportMenu({
  institutionId,
  filters,
}: {
  institutionId: string;
  filters: {
    view: "SUMMARY" | "CLASSES" | "ROSTER";
    academicYearId: string;
    trainingPathId?: string;
    teacherId?: string;
    search?: string;
    classId?: string;
    status?: string;
    academicStatus?: string;
  };
}): ReactElement {
  return <ReportExportMenu institutionId={institutionId} href={`/api/institutional/reports/teachers/export?${getTeacherReportQuery(filters)}`} />;
}
