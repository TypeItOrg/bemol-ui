"use client";

import type { ReactElement } from "react";

import { GraduationCapIcon } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { PersonInitialsAvatar } from "@features/guardian-workspace/components/person-initials-avatar";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: GraduationCapIcon,
  singular: "docente",
  plural: "docentes",
  emptyTitle: "No hay docentes con estudiantes",
  emptyDescription: "Los docentes con estudiantes en sus clases van a aparecer acá.",
};

export function TeacherReportTable({ data, hasSearch }: { data: PaginatedResponse<TeacherStudentCount>; hasSearch: boolean }): ReactElement {
  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table>
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead>Docente</TableHead>
            <TableHead className="w-1/3">Estudiantes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map(({ id, firstName, lastName, count }) => (
            <TableRow key={id} className="h-12">
              <TableCell className="font-medium whitespace-normal">
                <span className="inline-flex items-center gap-2.5">
                  <PersonInitialsAvatar firstName={firstName} lastName={lastName} />
                  {firstName} {lastName}
                </span>
              </TableCell>
              <TableCell className="tabular-nums">{reportNumberFormatter.format(count)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
