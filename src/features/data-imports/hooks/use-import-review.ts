import { startTransition, useActionState, useEffect, useRef, useState } from "react";

import { confirmImport, validateImport } from "@features/data-imports/actions/data-import.actions";
import { importFileSchema } from "@features/data-imports/schemas/data-import.schema";
import type { ImportActionState } from "@features/data-imports/types/import-action-state.types";
import type { ImportType } from "@features/data-imports/types/import-type.types";

type ReviewState = ImportActionState & { revision?: number; previewVersion?: number; confirmationError?: string; uncertain?: boolean };

export function useImportReview(type: ImportType) {
  const nextRevision = useRef(0);

  const [selection, setSelection] = useState<{ file: File; revision: number }>();

  const [fileError, setFileError] = useState<string>();

  const [expiredToken, setExpiredToken] = useState<string>();

  const submitting = useRef(false);

  const [state, dispatch, pending] = useActionState(async (previous: ReviewState, data: FormData): Promise<ReviewState> => {
    const revision = Number(data.get("revision"));

    const confirming = data.has("validationId");

    try {
      if (confirming) {
        const result = await confirmImport(type, {}, data);

        if (result.result) {
          return { revision, result: result.result };
        }

        return {
          ...previous,
          revision,
          confirmationError: result.error,
          requiresValidation: result.requiresValidation,
          uncertain: !result.requiresValidation,
        };
      }

      const result = await validateImport(type, {}, data);

      if (!result.preview && previous.revision === revision) {
        return { ...previous, error: result.error, confirmationError: undefined, requiresValidation: true };
      }

      return { ...result, revision, previewVersion: (previous.previewVersion ?? 0) + 1 };
    } catch {
      return confirming
        ? { ...previous, revision, uncertain: true, confirmationError: "No se pudo recuperar el resultado. Podés reintentar." }
        : {
            ...(previous.revision === revision && previous),
            revision,
            requiresValidation: true,
            confirmationError: undefined,
            error: "No se pudo validar el archivo. Intentá nuevamente.",
          };
    } finally {
      submitting.current = false;
    }
  }, {});

  const active = selection && state.revision === selection.revision ? state : {};

  const preview = active.preview;

  const result = active.result;

  const token = preview?.validationId;

  const expiresAt = preview?.expiresAt;

  const canConfirm = Boolean(
    selection && preview?.confirmable && token && !active.requiresValidation && (expiredToken !== token || active.uncertain),
  );

  useEffect(() => {
    if (!token || !expiresAt) {
      return;
    }

    const timeout = window.setTimeout(() => setExpiredToken(token), Math.max(0, Date.parse(expiresAt) - Date.now()));

    return () => window.clearTimeout(timeout);
  }, [token, expiresAt]);

  function clearFile() {
    setSelection(undefined);
    setFileError(undefined);
  }

  function chooseFile(files: File[]) {
    if (files.length === 0) {
      return;
    }

    const file = files[0];

    setFileError(undefined);

    if (files.length !== 1 || !importFileSchema.safeParse(file).success) {
      clearFile();
      setFileError("Seleccioná un archivo .xlsx de hasta 5 MiB.");

      return;
    }

    setSelection({ file, revision: ++nextRevision.current });
  }

  function submit(confirm: boolean) {
    if (!selection || submitting.current || (confirm && (!canConfirm || !token))) {
      return;
    }

    if (confirm && token && expiresAt && !active.uncertain && Date.parse(expiresAt) <= Date.now()) {
      setExpiredToken(token);

      return;
    }

    const data = new FormData();

    data.set("file", selection.file);
    data.set("revision", String(selection.revision));

    if (confirm && token) {
      data.set("validationId", token);
    }

    submitting.current = true;
    startTransition(() => dispatch(data));
  }

  return { active, preview, result, pending, selection, fileError, canConfirm, clearFile, chooseFile, submit };
}
