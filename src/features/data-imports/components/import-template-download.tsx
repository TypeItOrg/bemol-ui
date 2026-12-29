"use client";

import { useState, type FormEvent } from "react";

import { DownloadIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { Label } from "@common/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@common/components/ui/select";

import type { ImportType } from "@features/data-imports/types/import-type.types";

export function ImportTemplateDownload({ type, years }: { type: ImportType; years?: number[] | null }) {
  const [year, setYear] = useState("all");

  const [pending, setPending] = useState(false);

  const [error, setError] = useState<string>();

  async function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = year === "all" ? "" : `?${new URLSearchParams({ year })}`;

    setPending(true);
    setError(undefined);

    try {
      const response = await fetch(`/api/institutional/data-imports/${type}/template${query}`);

      if (!response.ok) {
        const payload = await response.json();

        setError(payload.message || "No se pudo descargar la plantilla.");

        return;
      }

      if (!response.headers.get("Content-Type")?.startsWith("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) {
        setError("No se recibió la plantilla. Revisá tu sesión e intentá nuevamente.");

        return;
      }

      const url = URL.createObjectURL(await response.blob());

      const link = document.createElement("a");

      link.href = url;
      link.download = `${type}.xlsx`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("No se pudo descargar la plantilla.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={download} className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        {type === "course-enrollments" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="import-template-year">Ciclo lectivo (opcional)</Label>
            <Select value={year} onValueChange={setYear} disabled={pending || years === null}>
              <SelectTrigger id="import-template-year" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {years?.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <Button type="submit" disabled={pending} variant="outline">
          <DownloadIcon data-icon="inline-start" />
          {pending ? "Descargando…" : "Descargar plantilla"}
        </Button>
      </div>
      {type === "course-enrollments" && years === null && (
        <p role="status" className="text-muted-foreground text-sm">
          No se pudieron cargar los ciclos lectivos. Podés descargar la plantilla para todos los ciclos.
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
