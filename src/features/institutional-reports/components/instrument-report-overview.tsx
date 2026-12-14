"use client";

import { useMemo, useState, type ReactElement } from "react";

import Link from "next/link";

import { ChevronRightIcon, Music2Icon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@common/components/ui/toggle-group";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import { ReportSearchInput } from "@features/institutional-reports/components/report-search-input";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { InstrumentReportMetric } from "@features/institutional-reports/types/instrument-report-metric.types";
import {
  getInstrumentReportHref,
  getInstrumentStudentCount,
  getInstrumentStudentLabel,
  normalizeReportSearch,
  reportNumberFormatter,
} from "@features/institutional-reports/utils/instrument-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function InstrumentReportOverview({
  institutionId,
  academicYear,
  instruments,
  initialMetric,
  initialSearch,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  instruments: InstrumentEnrollmentCount[];
  initialMetric: InstrumentReportMetric;
  initialSearch: string;
}): ReactElement {
  const [metric, setMetric] = useState(initialMetric);

  const [search, setSearch] = useState(initialSearch);

  const ranked = useMemo(
    () =>
      instruments
        .map((item) => ({ ...item, count: getInstrumentStudentCount(item, metric), searchName: normalizeReportSearch(item.instrumentName) }))
        .sort((a, b) => b.count - a.count || a.instrumentName.localeCompare(b.instrumentName, "es-AR")),
    [instruments, metric],
  );

  const searchTerm = search.trim();

  const normalizedSearch = normalizeReportSearch(searchTerm);

  const matches = ranked.filter((item) => item.searchName.includes(normalizedSearch));

  const maximum = Math.max(1, ranked[0]?.count ?? 0);

  return (
    <>
      <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} search={searchTerm} />
      {instruments.length === 0 ? (
        <DashboardEmptyState
          icon={Music2Icon}
          title="No hay instrumentos para mostrar"
          description="No hay cursos con instrumento para este ciclo dentro de tu alcance."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <ReportSearchInput className="min-w-0 flex-[1_1_16rem]" label="Buscar instrumento" onChange={setSearch} value={search} />
            <ToggleGroup
              aria-label="Estudiantes a comparar"
              className="bg-muted rounded-lg p-0.5"
              onValueChange={(value) => {
                if (value === "active" || value === "total") {
                  setMetric(value);
                }
              }}
              size="lg"
              spacing={1}
              type="single"
              value={metric}
            >
              <ToggleGroupItem className="data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-xs" value="active">
                En curso
              </ToggleGroupItem>
              <ToggleGroupItem className="data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-xs" value="total">
                Total del ciclo
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <section aria-label="Comparación por instrumento">
            <div className="text-muted-foreground flex justify-between gap-3 px-2 pb-2 text-sm sm:px-3">
              <span>Instrumento</span>
              <span>Estudiantes</span>
            </div>
            <p className="sr-only" role="status">
              {matches.length === 1 ? "1 instrumento" : `${matches.length} instrumentos`}
            </p>
            {matches.length === 0 ? (
              <p className="text-muted-foreground border-t px-2 py-4 text-sm sm:px-3">No se encontraron instrumentos.</p>
            ) : (
              <ul className="divide-y border-t">
                {matches.map(({ instrumentId, instrumentName, count }) => {
                  const formattedCount = reportNumberFormatter.format(count);

                  return (
                    <li key={instrumentId} className="min-w-0">
                      <Button
                        asChild
                        className="grid h-auto min-h-11 w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_1rem] gap-2 px-2 py-2 text-left whitespace-normal sm:grid-cols-[minmax(8rem,12rem)_minmax(0,1fr)_3rem_1rem] sm:gap-3 sm:px-3"
                        variant="ghost"
                      >
                        <Link
                          aria-label={`${instrumentName}: ${formattedCount} ${getInstrumentStudentLabel(count, metric)}. Ver detalle`}
                          href={getInstrumentReportHref(academicYear.id, metric, searchTerm, instrumentId)}
                          prefetch={false}
                        >
                          <span className="min-w-0 wrap-anywhere">{instrumentName}</span>
                          <span aria-hidden="true" className="bg-muted h-2 overflow-hidden rounded-full">
                            <span className="bg-primary block h-full rounded-full" style={{ width: `${(count / maximum) * 100}%` }} />
                          </span>
                          <span className="min-w-5 text-right font-semibold tabular-nums">{formattedCount}</span>
                          <ChevronRightIcon aria-hidden="true" className="text-muted-foreground" />
                        </Link>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
