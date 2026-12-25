"use client";

import { useActionState, useRef, type ReactElement } from "react";

import { ActionForm } from "@common/components/action-form";
import { Alert, AlertDescription } from "@common/components/ui/alert";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@common/components/ui/alert-dialog";
import { Button } from "@common/components/ui/button";
import { Field, FieldError, FieldLabel } from "@common/components/ui/field";
import { Textarea } from "@common/components/ui/textarea";
import { safelyRunAction } from "@common/utils/safe-action.util";

import { PrerequisiteWarning } from "@features/enrollment-applications/components/enrollment-course-heading";
import { PrerequisiteOverrideHistory } from "@features/enrollment-applications/components/prerequisite-override-history";
import type { AcademicRequirement } from "@features/enrollment-applications/types/academic-requirement.types";
import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";
import { OVERRIDE_REASON_LIMIT, OVERRIDE_SAVE_ERROR } from "@features/enrollment-applications/utils/prerequisite-override.util";

export function PrerequisiteOverrideDialog({
  courseName,
  missing,
  decisions = [],
  loading,
  loadError,
  authorize,
  onClose,
  onReload,
  confirmLabel = "Autorizar excepción",
}: {
  courseName: string;
  missing: readonly AcademicRequirement[];
  decisions?: readonly PrerequisiteOverride[];
  loading: boolean;
  loadError?: string;
  authorize?: (requestId: string, prerequisiteIds: string[], reason: string) => Promise<{ error?: string }>;
  onClose: () => void;
  onReload: () => void;
  confirmLabel?: string;
}): ReactElement {
  const attempt = useRef<{ fingerprint: string; requestId: string } | null>(null);

  const canAuthorize = Boolean(authorize && missing.length && !loading && !loadError);

  const [state, action, pending] = useActionState<{ error?: string; reasonError?: string; saved?: boolean }, FormData>(
    async (_previous, formData) => {
      const value = formData.get("reason");

      const reason = typeof value === "string" ? value.trim() : "";

      if (!reason || reason.length > OVERRIDE_REASON_LIMIT) {
        return { reasonError: "Ingresá un motivo de hasta 1000 caracteres." };
      }

      if (!authorize || !canAuthorize) {
        return { error: OVERRIDE_SAVE_ERROR };
      }

      const prerequisiteIds = missing.map((requirement) => requirement.prerequisiteId).sort();

      const fingerprint = JSON.stringify({ reason, prerequisiteIds });

      if (attempt.current?.fingerprint !== fingerprint) {
        attempt.current = { fingerprint, requestId: crypto.randomUUID() };
      }

      const result = await safelyRunAction(authorize(attempt.current.requestId, prerequisiteIds, reason), OVERRIDE_SAVE_ERROR);

      return result.error ? { error: result.error } : { saved: true };
    },
    {},
  );

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) {
          onClose();
        }
      }}
    >
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <ActionForm action={action} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Correlatividades</AlertDialogTitle>
            <AlertDialogDescription>{courseName}</AlertDialogDescription>
          </AlertDialogHeader>

          {loading ? (
            <p role="status" className="text-muted-foreground text-sm">
              Consultando correlatividades…
            </p>
          ) : null}
          {loadError ? (
            <Alert variant="destructive">
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
          ) : null}
          {state.error ? (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
          {state.saved ? (
            <p role="status" className="text-sm">
              Excepción registrada.
            </p>
          ) : null}

          {missing.length > 0 ? <PrerequisiteWarning requirements={missing} /> : null}
          {!loading && !loadError && missing.length === 0 && decisions.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hay correlatividades pendientes.</p>
          ) : null}

          <PrerequisiteOverrideHistory decisions={decisions} />

          {authorize && missing.length > 0 ? (
            <Field>
              <FieldLabel htmlFor="prerequisite-override-reason" required>
                Motivo de la excepción
              </FieldLabel>
              <Textarea
                id="prerequisite-override-reason"
                name="reason"
                maxLength={OVERRIDE_REASON_LIMIT}
                disabled={pending}
                aria-invalid={Boolean(state.reasonError)}
                aria-describedby={state.reasonError ? "prerequisite-override-reason-error" : undefined}
              />
              {state.reasonError ? <FieldError id="prerequisite-override-reason-error">{state.reasonError}</FieldError> : null}
            </Field>
          ) : null}

          <AlertDialogFooter>
            {loadError ? (
              <Button type="button" variant="outline" disabled={pending || loading} onClick={onReload}>
                Volver a consultar
              </Button>
            ) : null}
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>
              {canAuthorize ? "Cancelar" : "Cerrar"}
            </Button>
            {canAuthorize ? (
              <Button type="submit" disabled={pending}>
                {pending ? "Registrando…" : confirmLabel}
              </Button>
            ) : null}
          </AlertDialogFooter>
        </ActionForm>
      </AlertDialogContent>
    </AlertDialog>
  );
}
