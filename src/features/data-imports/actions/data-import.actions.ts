"use server";

import { revalidatePath } from "next/cache";

import { getResponseErrorActionState } from "@common/utils/action-state.util";

import { revalidateCourseEnrollmentViews } from "@features/course-enrollments/utils/revalidate-course-enrollment-views.util";
import { importFileSchema, importTypeSchema, validationIdSchema } from "@features/data-imports/schemas/data-import.schema";
import { fetchImportApi } from "@features/data-imports/services/import-api.service";
import type { ImportActionState } from "@features/data-imports/types/import-action-state.types";
import type { ImportPreview } from "@features/data-imports/types/import-preview.types";
import type { ImportResult } from "@features/data-imports/types/import-result.types";
import { canImport } from "@features/data-imports/utils/import-permission.util";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";

export async function validateImport(type: string, _state: ImportActionState, data: FormData): Promise<ImportActionState> {
  return sendImport(type, "validate", data);
}

export async function confirmImport(type: string, _state: ImportActionState, data: FormData): Promise<ImportActionState> {
  return sendImport(type, "confirm", data);
}

async function sendImport(type: string, operation: "validate" | "confirm", data: FormData): Promise<ImportActionState> {
  const kind = importTypeSchema.safeParse(type);

  const file = importFileSchema.safeParse(data.get("file"));

  if (!kind.success || !file.success) {
    return { error: "Seleccioná un archivo .xlsx de hasta 5 MiB." };
  }

  const body = new FormData();

  body.set("file", file.data);

  if (operation === "confirm") {
    const validation = validationIdSchema.safeParse(data.get("validationId"));

    if (!validation.success) {
      return { error: "Volvé a validar el archivo antes de confirmar.", requiresValidation: true };
    }

    body.set("validationId", validation.data);
  }

  const user = await requireInstitutionalUser();

  if (!canImport(user, kind.data)) {
    return { error: "No tenés permisos para este tipo de importación.", requiresValidation: true };
  }

  const response = fetchImportApi(user.institutionId, kind.data, operation, { method: "POST", body });

  const fallback =
    operation === "validate"
      ? "No se pudo validar el archivo. Intentá nuevamente."
      : "No se pudo recuperar el resultado. Podés reintentar esta confirmación.";

  const failure = await getResponseErrorActionState(response, [], fallback);

  if (failure) {
    const status = await response.then(
      (value) => value.status,
      () => null,
    );

    return { error: failure.error, requiresValidation: status === 409 || status === 403 || status === 401 };
  }

  try {
    const payload = await (await response).json();

    if (operation === "validate") {
      if (!Array.isArray(payload?.rows)) {
        return { error: fallback };
      }

      return { preview: payload as ImportPreview };
    }

    const result = payload as ImportResult;

    if (result.status !== "SUCCEEDED") {
      return { error: fallback };
    }

    if (kind.data === "people-students") {
      revalidatePath("/people");
      revalidatePath("/(institutional)/people/[id]", "page");
    } else {
      revalidateCourseEnrollmentViews();
      revalidatePath("/(institutional)/course-enrollments/[id]/waitlist", "page");
      revalidatePath("/enrollment-applications", "layout");
      revalidatePath("/reports");
    }

    return { result };
  } catch {
    return { error: fallback };
  }
}
