"use client";

import { useMemo, useState, type ReactElement } from "react";

import { ReportSearchInput } from "@features/institutional-reports/components/report-search-input";
import type { AcademicReportCount } from "@features/institutional-reports/types/academic-report-count.types";
import { normalizeReportSearch, reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";

export function AcademicReportRanking({ entries, searchLabel }: { entries: AcademicReportCount[]; searchLabel?: string }): ReactElement {
  const [search, setSearch] = useState("");

  const term = normalizeReportSearch(search.trim());

  const hasSearch = term !== "";

  const { maximum, searchableEntries } = useMemo(
    () => ({
      maximum: entries.reduce((current, item) => Math.max(current, item.count), 1),
      searchableEntries: hasSearch ? entries.map((entry) => ({ ...entry, searchName: normalizeReportSearch(entry.name) })) : [],
    }),
    [entries, hasSearch],
  );

  const visibleEntries = hasSearch ? searchableEntries.filter(({ searchName }) => searchName.includes(term)) : entries;

  return (
    <div className="flex flex-col gap-3">
      {searchLabel ? <ReportSearchInput label={searchLabel} onChange={setSearch} value={search} /> : null}
      {visibleEntries.length === 0 ? (
        <p className="text-muted-foreground text-sm" role="status">
          No se encontraron resultados.
        </p>
      ) : (
        <ul className="flex min-w-0 flex-col gap-3" aria-label="Comparación">
          {visibleEntries.map(({ id, name, count }) => (
            <li key={id} className="flex min-w-0 flex-col gap-1.5">
              <div className="flex min-w-0 justify-between gap-2 text-sm">
                <span className="min-w-0 wrap-anywhere">{name}</span>
                <span className="shrink-0 font-semibold tabular-nums">{reportNumberFormatter.format(count)}</span>
              </div>
              <div aria-hidden="true" className="bg-muted h-2 overflow-hidden rounded-full">
                <div className="bg-primary h-full rounded-full" style={{ width: `${(count / maximum) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
