"use client";

import { useMemo, useState, type ReactElement } from "react";

import Link from "next/link";

import { ChevronRightIcon, CircleCheckIcon, InfoIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@common/components/ui/alert";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Input } from "@common/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@common/components/ui/toggle-group";

import type { SpaceAcademicResultCategory } from "@features/institutional-reports/types/space-academic-result-category.types";
import type { SpaceAcademicResultsFiltersValue } from "@features/institutional-reports/types/space-academic-results-filters.types";
import type { SpaceAcademicResultsReport } from "@features/institutional-reports/types/space-academic-results-report.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import {
  formatStudyPlanLabel,
  getSpaceAcademicResultsHref,
  normalizeSpaceSearch,
} from "@features/institutional-reports/utils/space-academic-results.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function SpaceAcademicResultsOverview({
  report,
  filters,
  initialCategory = "ALL",
}: {
  report: SpaceAcademicResultsReport;
  filters: SpaceAcademicResultsFiltersValue;
  initialCategory?: SpaceAcademicResultCategory;
}): ReactElement {
  const [category, setCategory] = useState<SpaceAcademicResultCategory>(initialCategory);

  const [search, setSearch] = useState("");

  const normalizedSearch = normalizeSpaceSearch(search.trim());

  const categoryMatches = useMemo(
    () =>
      report.spaces.filter((space) => {
        if (category === "APPROVED") {
          return space.approvedCount > 0;
        }

        if (category === "REGULARIZED") {
          return space.regularizedCount > 0;
        }

        return true;
      }),
    [report.spaces, category],
  );

  const visibleSpaces = useMemo(() => {
    if (!normalizedSearch) {
      return categoryMatches;
    }

    return categoryMatches.filter((space) => {
      const searchable = normalizeSpaceSearch(
        `${space.academicSpaceName} ${space.trainingPathName} ${space.studyPlanName} ${space.academicLevelName ?? ""}`,
      );

      return searchable.includes(normalizedSearch);
    });
  }, [categoryMatches, normalizedSearch]);

  if (report.spaces.length === 0) {
    return (
      <DashboardEmptyState
        icon={CircleCheckIcon}
        title="No se encontraron resultados académicos"
        description="No se encontraron aprobaciones ni regularizaciones para los filtros seleccionados."
      />
    );
  }

  const showNoApprovalsBanner = report.approvedTotal === 0 && category !== "REGULARIZED";

  let resultsContent: ReactElement;

  if (categoryMatches.length === 0) {
    resultsContent = (
      <DashboardEmptyState
        icon={CircleCheckIcon}
        title={category === "APPROVED" ? "No se encontraron aprobaciones" : "No se encontraron regularizaciones"}
        description={
          category === "APPROVED"
            ? "No se encontraron aprobaciones para los filtros seleccionados."
            : "No se encontraron regularizaciones para los filtros seleccionados."
        }
      />
    );
  } else if (visibleSpaces.length === 0) {
    resultsContent = (
      <p className="text-muted-foreground border-t px-2 py-4 text-sm sm:px-3">No se encontraron espacios curriculares para la búsqueda.</p>
    );
  } else {
    resultsContent = (
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Espacio curricular</TableHead>
              <TableHead>Nivel</TableHead>
              <TableHead>Trayecto y plan</TableHead>
              <TableHead className="text-right">Aprobados</TableHead>
              <TableHead className="text-right">Regularizados</TableHead>
              <TableHead className="text-right">Detalle</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleSpaces.map((space) => (
              <TableRow key={space.studyPlanSpaceId}>
                <TableCell className="font-medium whitespace-normal">{space.academicSpaceName}</TableCell>
                <TableCell className="whitespace-normal">
                  <Badge variant="outline">{space.academicLevelName ?? "Sin nivel"}</Badge>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <p className="text-sm font-medium">{space.trainingPathName}</p>
                  <p className="text-muted-foreground text-xs">{formatStudyPlanLabel(space.studyPlanName, space.studyPlanVersion)}</p>
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{reportNumberFormatter.format(space.approvedCount)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{reportNumberFormatter.format(space.regularizedCount)}</TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="ghost">
                    <Link
                      aria-label={`Ver detalle de ${space.academicSpaceName} (${space.academicLevelName ?? "Sin nivel"}, ${space.trainingPathName})`}
                      href={getSpaceAcademicResultsHref(filters, { studyPlanSpaceId: space.studyPlanSpaceId, category })}
                      prefetch={false}
                    >
                      Ver listado
                      <ChevronRightIcon aria-hidden="true" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Aprobaciones</p>
            <p className="text-muted-foreground text-xs">Aprobado y Promocionado (únicos por espacio)</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.approvedTotal)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Regularizaciones</p>
            <p className="text-muted-foreground text-xs">Regularizado (únicos por espacio)</p>
          </div>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.regularizedTotal)}</strong>
        </div>
      </div>

      {showNoApprovalsBanner ? (
        <Alert>
          <InfoIcon aria-hidden="true" />
          <AlertTitle>Sin aprobaciones para los filtros seleccionados</AlertTitle>
          <AlertDescription>No se encontraron aprobaciones para los filtros seleccionados. Solo se registran regularizaciones.</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          className="min-w-0 flex-[1_1_16rem]"
          aria-label="Buscar espacio, trayecto, plan o nivel"
          placeholder="Buscar espacio, trayecto, plan o nivel"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <ToggleGroup
          aria-label="Filtrar resultados por categoría"
          className="bg-muted rounded-lg p-0.5"
          onValueChange={(value) => {
            if (value === "ALL" || value === "APPROVED" || value === "REGULARIZED") {
              setCategory(value);
            }
          }}
          size="lg"
          spacing={1}
          type="single"
          value={category}
        >
          <ToggleGroupItem className="data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-xs" value="ALL">
            Todos
          </ToggleGroupItem>
          <ToggleGroupItem className="data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-xs" value="APPROVED">
            Aprobados
          </ToggleGroupItem>
          <ToggleGroupItem className="data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-xs" value="REGULARIZED">
            Regularizados
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {resultsContent}
    </div>
  );
}
