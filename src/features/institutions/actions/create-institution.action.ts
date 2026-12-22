"use server";

import { revalidatePath } from "next/cache";

import { INVALID_ACTION_ARGUMENTS } from "@common/utils/action-argument.util";
import { getResponseErrorActionState, getValidationActionState } from "@common/utils/action-state.util";

import { INSTITUTION_ERROR_MESSAGES } from "@features/institutions/constants/error-messages.constants";
import { PUBLIC_SUBDOMAIN_PATTERN } from "@features/institutions/constants/public-subdomain.constants";
import { institutionFormSchema } from "@features/institutions/schemas/institution-form.schema";
import { type InstitutionActionState } from "@features/institutions/types/institution-action-state.types";
import { INSTITUTION_FORM_FIELD_NAMES } from "@features/institutions/types/institution-form-field-name.types";
import { platformApiFetch } from "@features/platform-auth/services/platform-api-fetch.service";

export async function createInstitutionAction(formData: FormData): Promise<InstitutionActionState> {
  const rawActive = formData.get("active");

  if (rawActive !== "true" && rawActive !== "false") {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const payload = {
    name: formData.get("name"),
    shortName: formData.get("shortName") ?? "",
    cityId: formData.get("cityId"),
    street: formData.get("street"),
    number: formData.get("number"),
    neighborhood: formData.get("neighborhood") || "",
    additionalInfo: formData.get("additionalInfo") || "",
    phoneNumber: formData.get("phoneNumber") || "",
    email: formData.get("email") || "",
  };

  const parsed = institutionFormSchema.safeParse(payload);

  if (!parsed.success) {
    return getValidationActionState(parsed.error.issues, INSTITUTION_FORM_FIELD_NAMES);
  }

  const publicSubdomain = formData.get("publicSubdomain");

  if (typeof publicSubdomain !== "string" || !PUBLIC_SUBDOMAIN_PATTERN.test(publicSubdomain)) {
    return { publicSubdomainError: INSTITUTION_ERROR_MESSAGES.PUBLIC_ACCESS_INVALID };
  }

  const response = platformApiFetch("/api/v1/admin/institutions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...parsed.data, publicSubdomain, active: rawActive === "true" }),
  });

  const errorState = await getResponseErrorActionState(
    response,
    [...INSTITUTION_FORM_FIELD_NAMES, "publicSubdomain"],
    INSTITUTION_ERROR_MESSAGES.CREATE_INSTITUTION,
  );

  if (errorState) {
    const { publicSubdomain: publicSubdomainError, ...fieldErrors } = errorState.fieldErrors ?? {};

    return { error: errorState.error, fieldErrors, publicSubdomainError };
  }

  revalidatePath("/admin/institutions");

  return { success: true };
}
