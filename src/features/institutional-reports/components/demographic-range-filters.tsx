"use client";

import { useId, useState, type ReactElement } from "react";

import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { Input } from "@common/components/ui/input";

import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { demographicRangesError } from "@features/institutional-reports/utils/demographic-report-query.util";

type Range = { id: number; from: string; to: string };

export function DemographicRangeFilters({
  institutionId,
  ageRanges = "",
  startDate = "",
  endDate = "",
  needsDates,
  exportHref,
}: {
  institutionId: string;
  ageRanges?: string;
  startDate?: string;
  endDate?: string;
  needsDates: boolean;
  exportHref?: string;
}): ReactElement {
  const base = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const [ranges, setRanges] = useState<Range[]>(() =>
    ageRanges
      ? ageRanges.split(",").map((value, id) => {
          const [from, to] = value.split("-");

          return { id, from, to: to ?? "" };
        })
      : [],
  );

  const [start, setStart] = useState(startDate);

  const [end, setEnd] = useState(endDate);

  const [error, setError] = useState<string>();

  const encoded = ranges.map(({ from, to }) => `${from}-${to}`).join(",");

  const dirty = encoded !== ageRanges || start !== startDate || end !== endDate;

  return (
    <>
      <form
        className="flex flex-col gap-3 rounded-lg border p-4"
        onSubmit={(event) => {
          event.preventDefault();

          const message = demographicRangesError(ranges.map(({ from, to }) => [from, to]));

          setError(message);

          if (!message) {
            navigate({ ageRanges: encoded || undefined, startDate: start || undefined, endDate: end || undefined });
          }
        }}
      >
        {needsDates ? (
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1 text-sm">
              Inicio del ciclo
              <Input type="date" value={start} onChange={(event) => setStart(event.target.value)} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Fin del ciclo cerrado
              <Input type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
            </label>
          </div>
        ) : null}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">Rangos de edad</legend>
          {ranges.map(({ id, from, to }, index) => (
            <div className="flex flex-wrap items-end gap-2" key={id}>
              <label htmlFor={`${base}-from-${id}`} className="flex flex-col gap-1 text-sm">
                Desde <span className="sr-only">del rango {index + 1}</span>
                <Input
                  id={`${base}-from-${id}`}
                  type="number"
                  min="0"
                  className="w-28"
                  value={from}
                  onChange={(event) => setRanges(ranges.map((row) => (row.id === id ? { ...row, from: event.target.value } : row)))}
                />
              </label>
              <label htmlFor={`${base}-to-${id}`} className="flex flex-col gap-1 text-sm">
                Hasta <span className="sr-only">del rango {index + 1}</span>
                <Input
                  id={`${base}-to-${id}`}
                  type="number"
                  min="0"
                  className="w-28"
                  value={to}
                  onChange={(event) => setRanges(ranges.map((row) => (row.id === id ? { ...row, to: event.target.value } : row)))}
                />
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Quitar rango ${index + 1}`}
                onClick={() => setRanges(ranges.filter((row) => row.id !== id))}
              >
                <XIcon aria-hidden />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => {
              const id = Math.max(-1, ...ranges.map((row) => row.id)) + 1;

              setRanges([...ranges, { id, from: "", to: "" }]);
            }}
          >
            <PlusIcon aria-hidden /> Agregar rango
          </Button>
        </fieldset>
        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="self-start" disabled={isPending || !dirty}>
          Aplicar filtros
        </Button>
      </form>
      {exportHref ? (
        <div className="flex justify-end">
          <ReportExportMenu href={exportHref} institutionId={institutionId} disabled={dirty} />
        </div>
      ) : null}
    </>
  );
}
