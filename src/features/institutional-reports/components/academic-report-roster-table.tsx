import type { ReactElement } from "react";

import type { LucideIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { CourseEnrollmentSchedules } from "@features/course-enrollments/components/course-enrollment-schedules";
import {
  getCourseEnrollmentSituationLabel,
  getCourseEnrollmentSituationVariant,
} from "@features/course-enrollments/utils/course-enrollment-situation.util";
import { ReportSpaceCell } from "@features/institutional-reports/components/report-space-cell";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentReportEnrollment } from "@features/institutional-reports/types/instrument-report-enrollment.types";

export function AcademicReportRosterTable({
  icon: Icon,
  enrollments,
  hasSearch,
  showClass,
  emptyDescription,
}: {
  icon: LucideIcon;
  enrollments: PaginatedResponse<InstrumentReportEnrollment>;
  hasSearch: boolean;
  showClass: boolean;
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
      <Table className={showClass ? "min-w-192" : "min-w-128"}>
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead>Estudiante</TableHead>
            {showClass ? (
              <>
                <TableHead>Curso</TableHead>
                <TableHead>Clase</TableHead>
              </>
            ) : null}
            <TableHead>Horarios</TableHead>
            <TableHead>Situación</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrollments.items.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.studentName}</TableCell>
              {showClass ? (
                <>
                  <ReportSpaceCell name={row.academicSpaceName} plan={row} />
                  <TableCell className="tabular-nums">{row.courseClassLabel.replace(/^Clase /i, "")}</TableCell>
                </>
              ) : null}
              <TableCell>
                <CourseEnrollmentSchedules schedules={row.schedules} />
              </TableCell>
              <TableCell>
                <Badge variant={getCourseEnrollmentSituationVariant(row.status, row.academicStatus)}>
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
