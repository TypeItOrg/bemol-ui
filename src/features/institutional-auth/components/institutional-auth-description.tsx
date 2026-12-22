"use client";

import type { ReactElement } from "react";

import { useInstitutionalBrand } from "@features/institutional-auth/components/institutional-brand-context";

type InstitutionalAuthDescriptionProps = {
  before: string;
  after: string;
};

export function InstitutionalAuthDescription({ before, after }: InstitutionalAuthDescriptionProps): ReactElement {
  const institution = useInstitutionalBrand();

  return (
    <>
      {before}
      <strong>{institution?.name}</strong>
      {after}
    </>
  );
}
