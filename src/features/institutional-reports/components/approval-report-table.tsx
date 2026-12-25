"use client";

import type { ReactElement } from "react";

import Link from "next/link";

import { BookMarkedIcon, BookOpenIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { DataTableIconLabel } from "@common/components/ui/data-table-icon-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { ApprovedSpaceCount } from "@features/institutional-reports/types/approved-space-count.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";
import { getReportHref, reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const copy = {
  icon: <BookOpenIcon className="size-5" aria-hidden="true" />,
  singular: "espacio",
  plural: "espacios",
  emptyTitle: "No hay resultados para mostrar",
  emptyDescription: "Los espacios con resultados de regularización, aprobación o promoción van a aparecer acá.",
};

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
      <Table className="min-w-192">
        <TableHeader className="bg-muted">
          <TableRow className="h-11">
            <TableHead>Espacio</TableHead>
            <TableHead>Plan y versión</TableHead>
            <TableHead>Trayecto</TableHead>
            <TableHead>Nivel</TableHead>
            <TableHead>Regularizados</TableHead>
            <TableHead>
              Aprobados
              <span className="text-muted-foreground block text-xs font-normal">Incluye promocionados</span>
            </TableHead>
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
                  {space.studyPlanName} · v{space.studyPlanVersion}
                </DataTableIconLabel>
              </TableCell>
              <TableCell>{space.trainingPathName}</TableCell>
              <TableCell>{space.academicLevelName ?? "Sin nivel"}</TableCell>
              <TableCell className="tabular-nums">
                <Button variant="link" asChild className="px-0">
                  <Link
                    href={rosterHref(space.id, "REGULARIZED")}
                    prefetch={false}
                    aria-label={`Ver nómina de regularizados de ${space.name}, ${space.studyPlanName} v${space.studyPlanVersion}, ${space.trainingPathName}`}
                  >
                    {reportNumberFormatter.format(space.regularizedCount)}
                  </Link>
                </Button>
              </TableCell>
              <TableCell className="tabular-nums">
                <Button variant="link" asChild className="px-0">
                  <Link
                    href={rosterHref(space.id, "APPROVED")}
                    prefetch={false}
                    aria-label={`Ver nómina de aprobados de ${space.name}, ${space.studyPlanName} v${space.studyPlanVersion}, ${space.trainingPathName}`}
                  >
                    {reportNumberFormatter.format(space.count)}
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
