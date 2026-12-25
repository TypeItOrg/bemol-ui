"use client";

import type { ReactElement } from "react";

import Link from "next/link";

import { EllipsisVerticalIcon, Music2Icon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@common/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { PAGE_SIZE_OPTIONS } from "@common/utils/pagination-query.util";

import { InstrumentIconBadge } from "@features/academic/components/instrument-icon-badge";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import { getReportHref, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: <Music2Icon className="size-5" aria-hidden="true" />,
  singular: "instrumento",
  plural: "instrumentos",
  emptyTitle: "No hay instrumentos para mostrar",
  emptyDescription: "Los instrumentos del catálogo y de las cursadas en el alcance del reporte van a aparecer acá.",
};

export function InstrumentReportTable({
  academicYearId,
  data,
  hasSearch,
  search,
  trainingPathId,
  filterInstrumentId,
}: {
  academicYearId: string;
  data: PaginatedResponse<InstrumentEnrollmentCount>;
  hasSearch: boolean;
  search?: string;
  trainingPathId?: string;
  filterInstrumentId?: string;
}): ReactElement {
  const hasListState = data.page !== 0 || data.size !== PAGE_SIZE_OPTIONS[0] || Boolean(search || trainingPathId || filterInstrumentId);

  const returnTo = hasListState
    ? getReportHref({
        academicYearId,
        report: "instruments",
        trainingPathId,
        filterInstrumentId,
        page: String(data.page),
        size: String(data.size),
        search,
      })
    : undefined;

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
          {data.items.map(({ instrumentId, instrumentName, instrumentIcon, enrolledStudents, totalStudents, hasOffer }) => {
            const detail = (
              <Link
                className="px-2.5 py-1.5"
                href={getReportHref({ academicYearId, report: "instruments", instrumentId, trainingPathId, returnTo })}
                prefetch={false}
              >
                Ver detalle
              </Link>
            );

            const row = (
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
                    {!hasOffer ? <Badge variant="secondary">Sin oferta</Badge> : null}
                    {hasOffer && totalStudents === 0 ? <Badge variant="secondary">Sin estudiantes</Badge> : null}
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">{reportNumberFormatter.format(enrolledStudents)}</TableCell>
                <TableCell className="tabular-nums">{reportNumberFormatter.format(totalStudents)}</TableCell>
              </TableRow>
            );

            return (
              <ContextMenu key={instrumentId}>
                <ContextMenuTrigger asChild>{row}</ContextMenuTrigger>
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
