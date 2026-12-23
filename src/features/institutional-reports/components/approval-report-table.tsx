"use client";

import type { ReactElement } from "react";

import { BookMarkedIcon, BookOpenIcon } from "lucide-react";

import { DataTableIconLabel } from "@common/components/ui/data-table-icon-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import { formatApprovedSpacePlan, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: BookOpenIcon,
  singular: "espacio",
  plural: "espacios",
  emptyTitle: "No hay espacios aprobados",
  emptyDescription: "Los espacios con estudiantes aprobados o promocionados van a aparecer acá.",
};

export function ApprovalReportTable({ data, hasSearch }: { data: PaginatedResponse<ApprovedSpaceCount>; hasSearch: boolean }): ReactElement {
  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table className="min-w-160">
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead>Espacio</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Estudiantes aprobados</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((space) => (
            <TableRow key={space.id} className="h-12">
              <TableCell className="font-medium whitespace-normal">
                <DataTableIconLabel icon={BookOpenIcon}>{space.name}</DataTableIconLabel>
              </TableCell>
              <TableCell>
                <DataTableIconLabel icon={BookMarkedIcon}>
                  <div>
                    <div>{formatApprovedSpacePlan(space)}</div>
                    <div className="text-muted-foreground">{space.academicLevelName ?? "Sin nivel"}</div>
                  </div>
                </DataTableIconLabel>
              </TableCell>
              <TableCell className="tabular-nums">{reportNumberFormatter.format(space.count)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
