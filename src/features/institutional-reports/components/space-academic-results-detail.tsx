import type { ReactElement } from "react";

import Link from "next/link";

import { CircleCheckIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { SpaceAcademicResultCategory } from "@features/institutional-reports/types/space-academic-result-category.types";
import type { SpaceAcademicResultDetail } from "@features/institutional-reports/types/space-academic-result-detail.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";
import {
  formatStudyPlanLabel,
  getSpaceAcademicResultBadgeVariant,
  getSpaceAcademicResultsHref,
  getSpaceAcademicResultStatusLabel,
} from "@features/institutional-reports/utils/space-academic-results.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function SpaceAcademicResultsDetail({
  detail,
  filters,
  category,
  academicYearLabel,
}: {
  detail: SpaceAcademicResultDetail;
  filters: SpaceAcademicResultsFiltersValue;
  category: SpaceAcademicResultCategory;
  academicYearLabel?: string;
}): ReactElement {
  const metadataParts = [
    detail.trainingPathName,
    formatStudyPlanLabel(detail.studyPlanName, detail.studyPlanVersion),
    detail.academicLevelName ?? "Sin nivel",
  ];

  if (academicYearLabel) {
    metadataParts.push(`Ciclo ${academicYearLabel}`);
  }

  const tabs: { value: SpaceAcademicResultCategory; label: string }[] = [
    { value: "ALL", label: "Todos" },
    { value: "APPROVED", label: `Aprobados (${reportNumberFormatter.format(detail.approvedCount)})` },
    { value: "REGULARIZED", label: `Regularizados (${reportNumberFormatter.format(detail.regularizedCount)})` },
  ];

  let emptyTitle = "No se encontraron estudiantes";

  let emptyDescription = "No hay resultados académicos para este espacio con los filtros seleccionados.";

  if (category === "APPROVED") {
    emptyTitle = "No se encontraron aprobaciones";
    emptyDescription = "No se encontraron aprobaciones para este espacio con los filtros seleccionados.";
  } else if (category === "REGULARIZED") {
    emptyTitle = "No se encontraron regularizaciones";
    emptyDescription = "No se encontraron regularizaciones para este espacio con los filtros seleccionados.";
  }

  return (
    <>
      <div>
        <Button asChild variant="outline" size="lg">
          <Link href={getSpaceAcademicResultsHref(filters)}>Volver al resumen</Link>
        </Button>
      </div>

      <SectionHeader icon={CircleCheckIcon} title={detail.academicSpaceName} description={metadataParts.join(" · ")} descriptionBreakpoint="sm" />

      <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Categoría de resultados">
        {tabs.map((tab) => (
          <Button key={tab.value} asChild size="sm" variant={category === tab.value ? "default" : "outline"}>
            <Link href={getSpaceAcademicResultsHref(filters, { studyPlanSpaceId: detail.studyPlanSpaceId, category: tab.value })} prefetch={false}>
              {tab.label}
            </Link>
          </Button>
        ))}
      </div>

      {detail.students.length === 0 ? (
        <DashboardEmptyState icon={CircleCheckIcon} title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estudiante</TableHead>
                <TableHead>DNI</TableHead>
                <TableHead>Legajo</TableHead>
                <TableHead>Ciclo lectivo</TableHead>
                <TableHead>Resultado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.students.map((student) => (
                <TableRow key={`${student.studentId}-${student.academicStatus}`}>
                  <TableCell className="font-medium whitespace-normal">{student.studentName}</TableCell>
                  <TableCell className="tabular-nums">{student.documentNumber}</TableCell>
                  <TableCell className="tabular-nums">{student.fileNumber ?? "—"}</TableCell>
                  <TableCell className="tabular-nums">{student.academicYear}</TableCell>
                  <TableCell>
                    <Badge variant={getSpaceAcademicResultBadgeVariant(student.academicStatus)}>
                      {getSpaceAcademicResultStatusLabel(student.academicStatus)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
