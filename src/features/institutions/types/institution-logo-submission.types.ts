import type { INSTITUTION_LOGO_INTENT } from "@features/institutions/constants/institution-logo.constants";
import type { UploadedInstitutionLogo } from "@features/institutions/types/uploaded-institution-logo.types";

export type InstitutionLogoSubmission =
  | { intent: typeof INSTITUTION_LOGO_INTENT.KEEP | typeof INSTITUTION_LOGO_INTENT.REMOVE }
  | { intent: typeof INSTITUTION_LOGO_INTENT.REPLACE; logo: UploadedInstitutionLogo };
