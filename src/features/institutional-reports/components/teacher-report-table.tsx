"use client";

import type { ReactElement } from "react";

import Link from "next/link";

import { GraduationCapIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { PersonInitialsAvatar } from "@features/guardian-workspace/components/person-initials-avatar";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { TeacherStudentCount } from "@features/institutional-reports/types/teacher-student-count.types";
import { getReportHref, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: <GraduationCapIcon className="size-5" aria-hidden="true" />,
  singular: "docente",
  plural: "docentes",
  emptyTitle: "No hay docentes asignados",
  emptyDescription: "Los docentes con clases en este ciclo van a aparecer acá.",
};

export function TeacherReportTable({
  data,
  hasSearch,
  academicYearId,
  trainingPathId,
  returnTo,
}: {
  data: PaginatedResponse<TeacherStudentCount>;
  hasSearch: boolean;
  academicYearId: string;
  trainingPathId?: string;
  returnTo: string;
}): ReactElement {
  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table>
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead>Docente</TableHead>
            <TableHead className="w-1/3">Estudiantes</TableHead>
            <TableHead className="w-24">
              <span className="sr-only">Acciones</span>
            </TableHead>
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
              <TableCell>
                <Button asChild variant="link" className="px-0">
                  <Link
                    href={getReportHref({ report: "teachers", academicYearId, trainingPathId, teacherId: id, returnTo })}
                    aria-label={`Ver detalle de ${firstName} ${lastName}`}
                    prefetch={false}
                  >
                    Ver detalle
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
