"use client";

import type { ReactElement } from "react";

import Link from "next/link";

import { EllipsisVerticalIcon, Music2Icon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@common/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { InstrumentIconBadge } from "@features/academic/components/instrument-icon-badge";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import { getReportHref, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: Music2Icon,
  singular: "instrumento",
  plural: "instrumentos",
  emptyTitle: "No hay instrumentos para mostrar",
  emptyDescription: "Los instrumentos de los cursos de este ciclo van a aparecer acá.",
};

export function InstrumentReportTable({
  academicYearId,
  data,
  hasSearch,
}: {
  academicYearId: string;
  data: PaginatedResponse<InstrumentEnrollmentCount>;
  hasSearch: boolean;
}): ReactElement {
  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table stickyActions className="min-w-120">
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead className="w-16">
              <span className="sr-only">Acciones</span>
            </TableHead>
            <TableHead>Instrumento</TableHead>
            <TableHead>Estudiantes en curso</TableHead>
            <TableHead>Total del ciclo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map(({ instrumentId, instrumentName, instrumentIcon, enrolledStudents, totalStudents }) => {
            const detail = (
              <Link className="px-2.5 py-1.5" href={getReportHref({ academicYearId, report: "instruments", instrumentId })} prefetch={false}>
                Ver detalle
              </Link>
            );

            return (
              <ContextMenu key={instrumentId}>
                <ContextMenuTrigger asChild>
                  <TableRow className="h-12">
                    <TableCell className="w-16">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Abrir acciones de ${instrumentName}`}>
                            <EllipsisVerticalIcon />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56 p-1.5">
                          <DropdownMenuItem asChild>{detail}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                    <TableCell className="font-medium">
                      <span className="inline-flex items-center gap-2.5">
                        <InstrumentIconBadge icon={instrumentIcon} />
                        {instrumentName}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums">{reportNumberFormatter.format(enrolledStudents)}</TableCell>
                    <TableCell className="tabular-nums">{reportNumberFormatter.format(totalStudents)}</TableCell>
                  </TableRow>
                </ContextMenuTrigger>
                <ContextMenuContent className="w-56 p-1.5">
                  <ContextMenuItem asChild>{detail}</ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            );
          })}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
