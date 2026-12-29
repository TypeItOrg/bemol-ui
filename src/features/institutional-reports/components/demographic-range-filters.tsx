"use client";

import { useId, useState, type ReactElement } from "react";

import { ChevronsUpDownIcon, XIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { Input } from "@common/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@common/components/ui/popover";

import { demographicRangesError } from "@features/institutional-reports/utils/demographic-report-query.util";

type Range = { id: number; from: string; to: string };

function parseRanges(ageRanges: string): Range[] {
  return ageRanges.split(",").map((value, id) => {
    const [from, to = ""] = value.split("-");

    return { id, from, to };
  });
}

export function DemographicRangeFilters({ ageRanges }: { ageRanges: string }): ReactElement {
  const id = useId();

  const { isPending, navigate } = useDataTableNavigation();

  const [open, setOpen] = useState(false);

  const [ranges, setRanges] = useState<Range[]>([]);

  const [error, setError] = useState<string>();

  function updateRanges(next: Range[]): void {
    setRanges(next);
    setError(undefined);
  }

  function updateRange(rangeId: number, values: Partial<Range>): void {
    updateRanges(ranges.map((range) => (range.id === rangeId ? { ...range, ...values } : range)));
  }

  function addRange(): void {
    const last = ranges[ranges.length - 1];

    updateRanges([...ranges, { id: last.id + 1, from: /^\d+$/.test(last.to) ? String(Number(last.to) + 1) : "", to: "" }]);
  }

  function applyRanges(): void {
    const message = demographicRangesError(ranges.map(({ from, to }) => [from, to]));

    setError(message);

    if (!message) {
      setOpen(false);
      navigate({
        ageRanges: ranges
          .toSorted((first, second) => Number(first.from) - Number(second.from))
          .map(({ from, to }) => `${Number(from)}-${Number(to)}`)
          .join(","),
      });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className="text-foreground text-sm font-medium">
        Rangos de edad
      </span>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            updateRanges(parseRanges(ageRanges));
          }

          setOpen(nextOpen);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            id={`${id}-trigger`}
            aria-labelledby={`${id}-label ${id}-trigger`}
            className="w-full justify-between text-base md:text-sm"
            disabled={isPending}
            size="lg"
            type="button"
            variant="outline"
          >
            <span className="min-w-0 flex-1 truncate text-left font-normal">{ageRanges.replaceAll("-", "–").replaceAll(",", ", ")}</span>
            <ChevronsUpDownIcon data-icon="inline-end" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          collisionPadding={16}
          aria-labelledby={`${id}-label`}
          className="w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) min-w-60 p-3 md:min-w-68"
          // Focusing the first age would open the phone keyboard over the ranges.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
        >
          <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              applyRanges();
            }}
          >
            <ul className="-mx-1 flex max-h-72 flex-col gap-2 overflow-y-auto p-1">
              {ranges.map(({ id: rangeId, from, to }, index) => (
                <li key={rangeId} className="flex items-center gap-2">
                  De
                  <Input
                    aria-label={`Desde del rango ${index + 1}`}
                    className="max-w-16 flex-1 px-1 text-center"
                    inputMode="numeric"
                    maxLength={3}
                    value={from}
                    onChange={(event) => updateRange(rangeId, { from: event.target.value })}
                  />
                  a
                  <Input
                    aria-label={`Hasta del rango ${index + 1}`}
                    className="max-w-16 flex-1 px-1 text-center"
                    inputMode="numeric"
                    maxLength={3}
                    value={to}
                    onChange={(event) => updateRange(rangeId, { to: event.target.value })}
                  />
                  años
                  {ranges.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="ml-auto"
                      aria-label={`Quitar rango ${index + 1}`}
                      onClick={() => updateRanges(ranges.filter((range) => range.id !== rangeId))}
                    >
                      <XIcon aria-hidden="true" />
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
            {error ? (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2 *:flex-[1_0_45%]">
              <Button type="button" variant="outline" onClick={addRange}>
                Agregar rango
              </Button>
              <Button type="submit">Aplicar</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
