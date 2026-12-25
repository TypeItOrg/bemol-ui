import type { ReactElement } from "react";

import type { LucideIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { CourseEnrollmentSchedules } from "@features/course-enrollments/components/course-enrollment-schedules";
import { getCourseEnrollmentSituationLabel } from "@features/course-enrollments/utils/course-enrollment-situation.util";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentReportEnrollment } from "@features/institutional-reports/types/instrument-report-enrollment.types";

export function AcademicReportRosterTable({
  icon: Icon,
  enrollments,
  hasSearch,
  emptyDescription,
}: {
  icon: LucideIcon;
  enrollments: PaginatedResponse<InstrumentReportEnrollment>;
  hasSearch: boolean;
  emptyDescription: string;
}): ReactElement {
  return (
    <ReportTableFrame
      copy={{
        icon: <Icon className="size-5" aria-hidden="true" />,
        singular: "cursada",
        plural: "cursadas",
        emptyTitle: "No hay cursadas para mostrar",
        emptyDescription: emptyDescription,
      }}
      data={enrollments}
      hasSearch={hasSearch}
    >
      <Table className="min-w-192">
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead>Estudiante</TableHead>
            <TableHead>Espacio y clase</TableHead>
            <TableHead>Plan de estudios</TableHead>
            <TableHead>Horarios</TableHead>
            <TableHead>Situación</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrollments.items.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.studentName}</TableCell>
              <TableCell>
                <div className="font-medium">{row.academicSpaceName}</div>
                <div className="text-muted-foreground">{row.courseClassLabel}</div>
              </TableCell>
              <TableCell>
                <div>{formatStudyPlanLabel(row)}</div>
                <div className="text-muted-foreground">{row.academicLevelName ?? "Sin nivel"}</div>
              </TableCell>
              <TableCell>
                <CourseEnrollmentSchedules schedules={row.schedules} />
              </TableCell>
              <TableCell>
                <Badge variant={row.status === "ENROLLED" ? "success" : "secondary"}>
                  {getCourseEnrollmentSituationLabel(row.status, row.academicStatus)}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
