"use client";

import type { ReactElement } from "react";

import { FieldError } from "@common/components/ui/field";

import { useInstitutionalBrand } from "@features/institutional-auth/components/institutional-brand-context";

export function InstitutionalAuthInstitutionField({ error }: { error?: string }): ReactElement {
  const institution = useInstitutionalBrand();

  return (
    <>
      <input name="institutionId" type="hidden" value={institution?.id ?? ""} />
      <FieldError>{error}</FieldError>
    </>
  );
}
