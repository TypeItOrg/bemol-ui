"use client";

import type { ReactElement } from "react";

import Link from "next/link";

import { BookOpenIcon, EllipsisVerticalIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { ReportSpaceCell } from "@features/institutional-reports/components/report-space-cell";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";
import { formatApprovedSpacePlan, getReportHref, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: <BookOpenIcon className="size-5" aria-hidden="true" />,
  singular: "espacio",
  plural: "espacios",
  emptyTitle: "No hay resultados para mostrar",
  emptyDescription: "Los espacios con resultados de regularización, aprobación o promoción van a aparecer acá.",
};

const rosters: { category: SpaceResultCategory; label: string }[] = [
  { category: "APPROVED", label: "Ver aprobados" },
  { category: "REGULARIZED", label: "Ver regularizados" },
];

export function ApprovalReportTable({
  data,
  hasSearch,
  filters,
  returnTo,
}: {
  data: PaginatedResponse<ApprovedSpaceCount>;
  hasSearch: boolean;
  filters: { academicYearId: string; trainingPathId?: string; studyPlanId?: string; levelId?: string };
  returnTo: string;
}): ReactElement {
  function rosterHref(spaceId: string, category: SpaceResultCategory): string {
    return getReportHref({ ...filters, report: "approvals", spaceId, category, returnTo });
  }

  return (
    <ReportTableFrame copy={copy} data={data} hasSearch={hasSearch}>
      <Table stickyActions className="min-w-160">
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead className="w-16">
              <span className="sr-only">Acciones</span>
            </TableHead>
            <TableHead>Espacio</TableHead>
            <TableHead>Nivel</TableHead>
            <TableHead>Regularizados</TableHead>
            <TableHead>Aprobados</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((space) => {
            const plan = formatApprovedSpacePlan(space);

            return (
              <TableRow key={space.id} className="h-12">
                <TableCell className="w-16">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Abrir acciones de ${space.name}, ${plan}`}>
                        <EllipsisVerticalIcon aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56 p-1.5">
                      {rosters.map(({ category, label }) => (
                        <DropdownMenuItem key={category} asChild>
                          <Link className="px-2.5 py-1.5" href={rosterHref(space.id, category)} prefetch={false}>
                            {label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
                <ReportSpaceCell name={space.name} plan={space} />
                <TableCell>{space.academicLevelName ?? "Sin nivel"}</TableCell>
                <TableCell className="tabular-nums">{reportNumberFormatter.format(space.regularizedCount)}</TableCell>
                <TableCell className="tabular-nums">{reportNumberFormatter.format(space.count)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ReportTableFrame>
  );
}
