import { z } from "zod";

import { createStrictFormBooleanSchema } from "@common/utils/strict-form-boolean.schema";

import { GUARDIAN_DEPENDENT_MESSAGES } from "@features/guardian-dependents/constants/guardian-dependent.constants";
import { GUARDIAN_RELATIONSHIP } from "@features/guardian-dependents/types/guardian-relationship.types";
import { requiredNationalitySchema, requiredPhoneSchema } from "@features/people/schemas/person-form.schema";
import { hasMinimumPersonAge } from "@features/people/utils/person-birth-date.util";

const guardianLinkFields = z.object({
  documentNumber: z
    .string()
    .min(1, { message: GUARDIAN_DEPENDENT_MESSAGES.REQUIRED_DOCUMENT, abort: true })
    .regex(/^\d{8}$/, GUARDIAN_DEPENDENT_MESSAGES.INVALID_DOCUMENT),
  relationship: z.enum(Object.values(GUARDIAN_RELATIONSHIP) as [string, ...string[]], GUARDIAN_DEPENDENT_MESSAGES.INVALID_RELATIONSHIP),
  // Raw form value: it must be explicit, a missing value is invalid rather than an implicit false.
  isPrimaryContact: createStrictFormBooleanSchema(GUARDIAN_DEPENDENT_MESSAGES.INVALID_PRIMARY_CONTACT),
  ownAccessRequested: createStrictFormBooleanSchema(GUARDIAN_DEPENDENT_MESSAGES.INVALID_OWN_ACCESS),
  email: z
    .union([z.literal(""), z.string().trim().email(GUARDIAN_DEPENDENT_MESSAGES.INVALID_EMAIL).max(150, GUARDIAN_DEPENDENT_MESSAGES.EMAIL_MAX_LENGTH)])
    .transform((value) => value || undefined),
});

export const createGuardianDependentSchema = z
  .discriminatedUnion("requestMode", [
    guardianLinkFields.extend({ requestMode: z.literal("EXISTING") }),
    guardianLinkFields.extend({
      requestMode: z.literal("NEW"),
      nationalityCountryId: requiredNationalitySchema,
      phoneNumber: requiredPhoneSchema,
      firstName: z
        .string()
        .trim()
        .min(1, { message: GUARDIAN_DEPENDENT_MESSAGES.REQUIRED_NAME, abort: true })
        .min(3, GUARDIAN_DEPENDENT_MESSAGES.INVALID_NAME)
        .max(255, GUARDIAN_DEPENDENT_MESSAGES.INVALID_NAME)
        .regex(/^[\p{L} ]+$/u, GUARDIAN_DEPENDENT_MESSAGES.INVALID_NAME),
      lastName: z
        .string()
        .trim()
        .min(1, { message: GUARDIAN_DEPENDENT_MESSAGES.REQUIRED_LAST_NAME, abort: true })
        .min(3, GUARDIAN_DEPENDENT_MESSAGES.INVALID_LAST_NAME)
        .max(255, GUARDIAN_DEPENDENT_MESSAGES.INVALID_LAST_NAME)
        .regex(/^[\p{L} ]+$/u, GUARDIAN_DEPENDENT_MESSAGES.INVALID_LAST_NAME),
      birthDate: z
        .string()
        .min(1, { message: GUARDIAN_DEPENDENT_MESSAGES.REQUIRED_BIRTH_DATE, abort: true })
        .refine(hasMinimumPersonAge, GUARDIAN_DEPENDENT_MESSAGES.INVALID_BIRTH_DATE),
    }),
  ])
  .refine((value) => !value.ownAccessRequested || Boolean(value.email), {
    path: ["email"],
    message: GUARDIAN_DEPENDENT_MESSAGES.REQUIRED_OWN_ACCESS_EMAIL,
  });
