"use client";

import { useState } from "react";

import { CheckCircle2Icon, FileSpreadsheetIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@common/components/ui/dialog";
import { Empty, EmptyHeader, EmptyMedia } from "@common/components/ui/empty";
import { FileDropzone, rejectFileDragOutside } from "@common/components/ui/file-dropzone";
import { FileUploadSelection } from "@common/components/ui/file-upload-selection";
import { cn } from "@common/utils/cn.util";

import { ImportIssues } from "@features/data-imports/components/import-issues";
import { ImportPreviewTable } from "@features/data-imports/components/import-preview-table";
import { ImportSummary } from "@features/data-imports/components/import-summary";
import { ImportTemplateDownload } from "@features/data-imports/components/import-template-download";
import { useImportReview } from "@features/data-imports/hooks/use-import-review";
import type { ImportType } from "@features/data-imports/types/import-type.types";

const spreadsheetFormats = [".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];

type ImportWorkflowProps = { type: ImportType; years?: number[] | null };

export function DataImportWorkflow({ type, years }: ImportWorkflowProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="ml-auto !w-auto">
          <FileSpreadsheetIcon data-icon="inline-start" aria-hidden="true" />
          Importar
        </Button>
      </DialogTrigger>
      {open && <ImportDialogContent type={type} years={years} />}
    </Dialog>
  );
}

function ImportDialogContent({ type, years }: ImportWorkflowProps) {
  const { active, preview, result, pending, selection, fileError, canConfirm, clearFile, chooseFile, submit } = useImportReview(type);

  const reviewErrors = preview && !preview.confirmable;

  const summary = preview?.confirmable ? preview : undefined;

  const uploading = !preview && !result;

  const title = type === "people-students" ? "Importar personas y estudiantes" : "Importar cursadas";

  const description =
    type === "people-students" ? "Completá el padrón en Excel antes de cargarlo." : "Elegí los estudiantes y las opciones de la plantilla.";

  const error = fileError || active.error || active.confirmationError;

  const reviewTitle = summary ? "Resumen de la importación" : "Datos que requieren corrección";

  const confirmLabel = active.uncertain ? "Reintentar confirmación" : "Confirmar importación";

  return (
    <DialogContent
      className={
        summary
          ? "max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[min(64rem,calc(100%-2rem))]"
          : "max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      }
      showCloseButton={false}
      onDragOver={rejectFileDragOutside}
      onDrop={(event) => {
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
        }
      }}
      onEscapeKeyDown={(event) => {
        if (pending) {
          event.preventDefault();
        }
      }}
      onInteractOutside={(event) => {
        if (pending) {
          event.preventDefault();
        }
      }}
    >
      <DialogHeader aria-live="polite">
        {result ? (
          <Empty className="min-h-56 px-4 py-8 sm:min-h-64">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-18 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2Icon aria-hidden="true" className="size-9" strokeWidth={1.75} />
              </EmptyMedia>
              <DialogTitle className="text-xl leading-tight font-semibold sm:text-2xl">Importación completada</DialogTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <DialogTitle>{preview ? reviewTitle : title}</DialogTitle>
        )}
        {uploading && <DialogDescription>{description}</DialogDescription>}
        {reviewErrors && <DialogDescription className="sr-only">Revisá las observaciones del archivo.</DialogDescription>}
        {summary && (
          <DialogDescription>
            Revisá los registros antes de confirmar la operación.
            {type === "people-students" && " No se crearán accesos ni se enviarán invitaciones."}
          </DialogDescription>
        )}
        {result && <DialogDescription className="sr-only">Ya podés cerrar o importar otra planilla.</DialogDescription>}
      </DialogHeader>

      {uploading && (
        <div className="min-w-0 space-y-4">
          <ImportTemplateDownload type={type} years={years} />
          <FileDropzone
            accept={spreadsheetFormats}
            inputLabel="Archivo .xlsx"
            selectLabel="Seleccionar planilla de Excel"
            title="Arrastrá la planilla o hacé clic para elegirla"
            dragTitle="Soltá la planilla para cargarla"
            description="Excel (.xlsx) · Hasta 5 MiB y 2.000 filas"
            disabled={pending}
            error={fileError}
            errorId="import-file-error"
            onSelectFiles={chooseFile}
          />
          {selection && (
            <FileUploadSelection
              file={selection.file}
              name={selection.file.name}
              label="Planilla seleccionada"
              statusLabel=""
              removeLabel="Quitar planilla"
              disabled={pending}
              onRemove={clearFile}
            />
          )}
        </div>
      )}

      {reviewErrors && <ImportIssues key={active.previewVersion} issues={preview.issues} />}
      {summary && (
        <div className="min-w-0 space-y-4">
          <ImportSummary counts={summary.entityCounts} />
          <ImportPreviewTable key={active.previewVersion} preview={summary} />
        </div>
      )}

      {error && (
        <p id="import-file-error" role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {summary && !canConfirm && !error && (
        <p role="status" className="text-muted-foreground">
          La validación venció. Validá de nuevo para confirmar.
        </p>
      )}

      <DialogFooter className={cn("flex-row justify-between sm:justify-between", result && "flex-wrap py-2.5")}>
        {preview ? (
          <Button type="button" variant="outline" disabled={pending} onClick={clearFile}>
            Volver
          </Button>
        ) : (
          <DialogClose asChild>
            <Button type="button" variant="ghost" disabled={pending}>
              Cerrar
            </Button>
          </DialogClose>
        )}
        {uploading && (
          <Button type="button" disabled={!selection || pending} onClick={() => submit(false)}>
            {pending ? "Validando…" : "Validar archivo"}
          </Button>
        )}
        {summary && !canConfirm && (
          <Button type="button" disabled={pending} onClick={() => submit(false)}>
            {pending ? "Validando…" : "Validar de nuevo"}
          </Button>
        )}
        {summary && canConfirm && (
          <Button type="button" disabled={pending} onClick={() => submit(true)}>
            {pending ? "Confirmando…" : confirmLabel}
          </Button>
        )}
        {result && (
          <Button type="button" variant="outline" onClick={clearFile}>
            Importar otra planilla
          </Button>
        )}
      </DialogFooter>
    </DialogContent>
  );
}
