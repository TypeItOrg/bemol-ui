"use client";

import type { ReactElement } from "react";

import { BookOpenIcon } from "lucide-react";

import { DataTableIconLabel } from "@common/components/ui/data-table-icon-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { AcademicReportCount } from "@features/institutional-reports/types/academic-report-count.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: BookOpenIcon,
  singular: "espacio",
  plural: "espacios",
  emptyTitle: "No hay espacios aprobados",
  emptyDescription: "Los espacios con cursadas aprobadas en este ciclo van a aparecer acá.",
};

export function ApprovalReportTable({ data, hasSearch }: { data: PaginatedResponse<AcademicReportCount>; hasSearch: boolean }): ReactElement {
  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table>
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead>Espacio</TableHead>
            <TableHead className="w-1/3">Aprobaciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map(({ id, name, count }) => (
            <TableRow key={id} className="h-12">
              <TableCell className="font-medium whitespace-normal">
                <DataTableIconLabel icon={BookOpenIcon}>{name}</DataTableIconLabel>
              </TableCell>
              <TableCell className="tabular-nums">{reportNumberFormatter.format(count)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
