"use server";

import { z } from "zod";

import type { PresignedUploadResult } from "@common/types/presigned-upload-result.types";
import { INVALID_ACTION_ARGUMENTS, isValidUuid } from "@common/utils/action-argument.util";
import { getResponseErrorActionState } from "@common/utils/action-state.util";
import { presignedUploadSchema } from "@common/utils/presigned-upload.util";

import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { INSTITUTION_ERROR_MESSAGES } from "@features/institutions/constants/error-messages.constants";
import type { InstitutionLogoScope } from "@features/institutions/types/institution-logo-scope.types";
import { getInstitutionLogoFileError } from "@features/institutions/utils/institution-logo-form.util";
import { platformApiFetch } from "@features/platform-auth/services/platform-api-fetch.service";

const presignedResponseSchema = presignedUploadSchema.extend({ version: z.string().min(1) });

export async function presignInstitutionLogoUploadAction(
  institutionId: string,
  scope: InstitutionLogoScope,
  contentType: string,
  fileSize: number,
): Promise<PresignedUploadResult<{ version: string }>> {
  if (!isValidUuid(institutionId)) {
    return { error: INVALID_ACTION_ARGUMENTS };
  }

  const fileError = getInstitutionLogoFileError({ type: contentType, size: fileSize });

  if (fileError) {
    return { error: fileError };
  }

  if (scope !== "platform") {
    const user = await getInstitutionalUser();

    if (!user || user.institutionId !== institutionId || !hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.INSTITUTION_UPDATE)) {
      return { error: INSTITUTION_ERROR_MESSAGES.LOGO_FORBIDDEN };
    }
  }

  const init = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType, fileSize }),
  };

  const pending =
    scope === "platform"
      ? platformApiFetch(`/api/v1/admin/institutions/${institutionId}/logo/upload-url`, init)
      : institutionalApiFetch(`/api/v1/institutions/${institutionId}/logo/upload-url`, init);

  const errorState = await getResponseErrorActionState(pending, ["file"], INSTITUTION_ERROR_MESSAGES.LOGO_UPDATE);

  if (errorState) {
    return { error: errorState.fieldErrors?.file ?? errorState.error ?? INSTITUTION_ERROR_MESSAGES.LOGO_UPDATE };
  }

  try {
    return { upload: presignedResponseSchema.parse(await (await pending).json()) };
  } catch {
    return { error: INSTITUTION_ERROR_MESSAGES.LOGO_UPDATE };
  }
}
