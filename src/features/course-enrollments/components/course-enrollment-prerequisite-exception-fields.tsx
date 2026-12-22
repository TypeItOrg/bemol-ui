"use client";

import type { ReactElement } from "react";

import { AlertTriangleIcon, CircleAlertIcon, ShieldAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@common/components/ui/alert";
import { Checkbox } from "@common/components/ui/checkbox";
import { Label } from "@common/components/ui/label";
import { Skeleton } from "@common/components/ui/skeleton";
import { Textarea } from "@common/components/ui/textarea";

import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";

type CourseEnrollmentPrerequisiteExceptionFieldsProps = {
  eligibility: AcademicEligibility | undefined;
  loading: boolean;
  error: string | undefined;
  canAuthorizeException: boolean;
  authorizeException: boolean;
  onAuthorizeExceptionChange: (checked: boolean) => void;
  reason: string;
  onReasonChange: (value: string) => void;
  disabled: boolean;
};

export function CourseEnrollmentPrerequisiteExceptionFields({
  eligibility,
  loading,
  error,
  canAuthorizeException,
  authorizeException,
  onAuthorizeExceptionChange,
  reason,
  onReasonChange,
  disabled,
}: CourseEnrollmentPrerequisiteExceptionFieldsProps): ReactElement | null {
  if (loading) {
    return (
      <div className="bg-muted/25 rounded-xl border p-4" role="status" aria-label="Verificando correlatividades">
        <Skeleton className="h-4 w-52" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>No se pudieron verificar las correlatividades</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!eligibility || eligibility.eligible) {
    return null;
  }

  const unmetRequirements = eligibility.requirements.filter((requirement) => !requirement.satisfied);

  return (
    <section
      aria-labelledby="prerequisite-exception-title"
      className="border-destructive/40 bg-destructive/5 flex min-w-0 flex-col gap-4 rounded-xl border p-5 md:p-6"
    >
      <div className="flex items-start gap-3">
        <AlertTriangleIcon className="text-destructive mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 space-y-2">
          <h2 id="prerequisite-exception-title" className="text-destructive text-sm font-semibold">
            Correlatividades incumplidas
          </h2>
          <p className="text-muted-foreground text-sm">El estudiante no cumple los siguientes requisitos académicos previos para este curso:</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {unmetRequirements.map((requirement) => (
              <li key={requirement.prerequisiteId}>
                <span className="font-medium">{requirement.academicSpaceName}</span> (
                {requirement.requiredCondition === "PASSED" ? "Aprobada" : "Regularizada"})
              </li>
            ))}
          </ul>
        </div>
      </div>

      {canAuthorizeException ? (
        <div className="bg-background space-y-4 rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id="authorize-prerequisite-exception"
              checked={authorizeException}
              disabled={disabled}
              onCheckedChange={(checked) => onAuthorizeExceptionChange(checked === true)}
            />
            <div className="space-y-1">
              <Label htmlFor="authorize-prerequisite-exception" className="cursor-pointer font-medium">
                Autorizar inscripción excepcional por incumplimiento de correlatividades
              </Label>
              <p className="text-muted-foreground text-xs">
                Esta excepción aplica únicamente a esta inscripción, no modifica las reglas del plan ni omite validaciones de cupos u horarios.
              </p>
            </div>
          </div>

          {authorizeException ? (
            <div className="space-y-2">
              <Label htmlFor="prerequisite-exception-reason">Motivo de la autorización excepcional *</Label>
              <Textarea
                id="prerequisite-exception-reason"
                name="prerequisiteExceptionReason"
                value={reason}
                onChange={(event) => onReasonChange(event.target.value)}
                disabled={disabled}
                maxLength={2000}
                rows={3}
                required
                placeholder="Indicá el motivo académico o resolución que justifica esta inscripción excepcional…"
              />
            </div>
          ) : null}
        </div>
      ) : (
        <Alert variant="destructive">
          <ShieldAlertIcon />
          <AlertTitle>Inscripción bloqueada</AlertTitle>
          <AlertDescription>No tenés permisos para autorizar inscripciones excepcionales por incumplimiento de correlatividades.</AlertDescription>
        </Alert>
      )}
    </section>
  );
}
