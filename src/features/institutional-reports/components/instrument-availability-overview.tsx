"use client";

import { useMemo, useState, type ReactElement } from "react";

import Link from "next/link";

import { ChevronRightIcon, Music2Icon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Input } from "@common/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { InstrumentAvailabilityFiltersValue } from "@features/institutional-reports/types/instrument-availability-filters.types";
import type { InstrumentAvailabilityReport } from "@features/institutional-reports/types/instrument-availability-report.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import { formatCapacitySummary, getInstrumentAvailabilityHref } from "@features/institutional-reports/utils/instrument-availability.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function InstrumentAvailabilityOverview({
  report,
  filters,
}: {
  report: InstrumentAvailabilityReport;
  filters: InstrumentAvailabilityFiltersValue;
}): ReactElement {
  const [search, setSearch] = useState("");

  const normalizedSearch = normalizeSearch(search.trim());

  const visibleInstruments = useMemo(() => {
    if (!normalizedSearch) {
      return report.instruments;
    }

    return report.instruments.filter((instrument) => {
      const searchable = normalizeSearch(`${instrument.instrumentName} ${instrument.trainingPathNames.join(" ")}`);

      return searchable.includes(normalizedSearch);
    });
  }, [report.instruments, normalizedSearch]);

  if (report.instruments.length === 0) {
    return (
      <DashboardEmptyState
        icon={Music2Icon}
        title="Sin instrumentos para mostrar"
        description="No se encontraron instrumentos disponibles para los filtros seleccionados."
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Instrumentos</p>
            <p className="text-muted-foreground text-xs">Incluye instrumentos sin estudiantes</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.instrumentCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Estudiantes únicos</p>
            <p className="text-muted-foreground text-xs">Inscripciones efectivas · Ciclo {report.academicYear}</p>
          </div>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.totalUniqueStudents)}</strong>
        </div>
      </div>

      <Input
        type="search"
        aria-label="Buscar instrumento o trayecto"
        placeholder="Buscar instrumento o trayecto"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {visibleInstruments.length === 0 ? (
        <p className="text-muted-foreground border-t px-2 py-4 text-sm sm:px-3">No se encontraron instrumentos para la búsqueda.</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Instrumento</TableHead>
                <TableHead>Trayectos</TableHead>
                <TableHead className="text-right">Clases</TableHead>
                <TableHead className="text-right">Estudiantes únicos</TableHead>
                <TableHead>Cupos</TableHead>
                <TableHead className="text-right">Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleInstruments.map((instrument) => (
                <TableRow key={instrument.instrumentId}>
                  <TableCell className="font-medium whitespace-normal">{instrument.instrumentName}</TableCell>
                  <TableCell className="whitespace-normal">
                    {instrument.trainingPathNames.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {instrument.trainingPathNames.map((pathName) => (
                          <Badge key={pathName} variant="outline">
                            {pathName}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">Sin cursos asignados</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{reportNumberFormatter.format(instrument.classCount)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {reportNumberFormatter.format(instrument.uniqueStudentCount)}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs tabular-nums">
                    {formatCapacitySummary(instrument.totalCapacity, instrument.occupiedCapacity, instrument.remainingCapacity)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link
                        aria-label={`Ver detalle de ${instrument.instrumentName}`}
                        href={getInstrumentAvailabilityHref(filters, instrument.instrumentId)}
                        prefetch={false}
                      >
                        Ver detalle
                        <ChevronRightIcon aria-hidden="true" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
