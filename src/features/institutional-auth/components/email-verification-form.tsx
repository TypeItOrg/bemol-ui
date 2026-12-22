"use client";

import { useState, type ReactElement } from "react";

import Link from "next/link";

import { InstitutionalAuthDescription } from "@features/institutional-auth/components/institutional-auth-description";
import { InstitutionalAuthStepHeader } from "@features/institutional-auth/components/institutional-auth-step-header";
import { useInstitutionalBrand } from "@features/institutional-auth/components/institutional-brand-context";
import { VerificationRequestForm } from "@features/institutional-auth/components/verification-request-form";
import type { EmailVerificationContext } from "@features/institutional-auth/types/email-verification-context.types";

export function EmailVerificationForm({ context }: { context?: EmailVerificationContext }): ReactElement {
  const institution = useInstitutionalBrand();

  const [documentNumber, setDocumentNumber] = useState(() => (context && context.institutionId === institution?.id ? context.documentNumber : ""));

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col justify-center p-5 sm:p-8">
        <InstitutionalAuthStepHeader
          showInstitutionName={false}
          title="Verificá tu correo electrónico"
          description={<InstitutionalAuthDescription before="Ingresá tus datos para verificar tu cuenta del portal institucional del " after="." />}
        />
        <VerificationRequestForm documentNumber={documentNumber} onDocumentNumberChange={setDocumentNumber} />
      </div>

      <footer className="text-muted-foreground flex min-h-[4.5rem] items-center justify-center gap-1 border-t px-5 text-center text-sm sm:px-8">
        <span>¿Ya verificaste tu cuenta?</span>
        <Link href="/auth/login" className="text-primary font-medium underline underline-offset-4">
          Iniciar sesión
        </Link>
      </footer>
    </div>
  );
}
