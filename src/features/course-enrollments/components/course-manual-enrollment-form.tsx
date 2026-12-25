"use client";

import { useActionState, useState, type ReactElement } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useQuery } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";

import { ActionForm } from "@common/components/action-form";
import { Alert, AlertDescription, AlertTitle } from "@common/components/ui/alert";
import { Button } from "@common/components/ui/button";
import { Skeleton } from "@common/components/ui/skeleton";
import { useActionFormErrorFocus } from "@common/hooks/use-action-form-error-focus";
import { getErrorMessage } from "@common/utils/error-message.util";

import {
  createManualCourseEnrollmentAction,
  createManualEnrollmentWithOverrideAction,
} from "@features/course-enrollments/actions/course-enrollment.actions";
import { CourseEnrollmentAssignmentFields } from "@features/course-enrollments/components/course-enrollment-assignment-fields";
import { CourseManualEnrollmentStudentFields } from "@features/course-enrollments/components/course-manual-enrollment-student-fields";
import { COURSE_ENROLLMENT_MESSAGES } from "@features/course-enrollments/constants/course-enrollment.constants";
import { useCourseEnrollmentOptions } from "@features/course-enrollments/hooks/use-course-enrollment-options";
import type { ManualEnrollmentCacheScope } from "@features/course-enrollments/types/manual-enrollment-cache-scope.types";
import { validateEnrollmentAssignment } from "@features/course-enrollments/utils/course-enrollment-assignment-validation.util";
import { PrerequisiteWarning } from "@features/enrollment-applications/components/enrollment-course-heading";
import { PrerequisiteOverrideDialog } from "@features/enrollment-applications/components/prerequisite-override-dialog";
import { fetchManualEligibility } from "@features/enrollment-applications/services/prerequisite-override-client.service";
import { remainingPrerequisites } from "@features/enrollment-applications/utils/prerequisite-override.util";

type CourseManualEnrollmentFormProps = ManualEnrollmentCacheScope & {
  returnTo: string;
  canOverridePrerequisites?: boolean;
};

export function CourseManualEnrollmentForm({
  institutionId,
  userId,
  personId,
  returnTo,
  canOverridePrerequisites = false,
}: CourseManualEnrollmentFormProps): ReactElement {
  const router = useRouter();

  const [studentId, setStudentId] = useState<string>();

  const [courseId, setCourseId] = useState("");

  const [overrideForm, setOverrideForm] = useState<FormData>();

  const checkEligibility = canOverridePrerequisites && Boolean(studentId && courseId);

  const eligibility = useQuery({
    queryKey: ["manual-prerequisite-eligibility", institutionId, personId, studentId, courseId],
    queryFn: ({ signal }) => fetchManualEligibility(studentId ?? "", courseId, signal),
    enabled: checkEligibility,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  const missing = eligibility.data && !eligibility.isError ? remainingPrerequisites(eligibility.data) : [];

  const needsOverride = missing.length > 0;

  const loadingEligibility = checkEligibility && eligibility.isPending;

  const { options, error: optionsError, loading: loadingOptions } = useCourseEnrollmentOptions({ courseId });

  const [state, formAction, isPending] = useActionState<{ error?: string; invalidDayIds?: string[] }, FormData>(async (_previous, formData) => {
    if (!options || loadingOptions) {
      return { error: optionsError ?? COURSE_ENROLLMENT_MESSAGES.LOADING_ASSIGNMENTS };
    }

    const validation = validateEnrollmentAssignment(formData, options);

    if (!validation.ok) {
      return { error: validation.message, invalidDayIds: validation.invalidDayIds };
    }

    if (loadingEligibility) {
      return { error: "Todavía se están consultando las correlatividades." };
    }

    if (needsOverride) {
      setOverrideForm(formData);

      return {};
    }

    return createManualCourseEnrollmentAction(formData);
  }, {});

  const formRef = useActionFormErrorFocus(state, isPending);

  const registerLabel = isPending ? "Registrando…" : "Registrar cursada";

  return (
    <>
      <ActionForm ref={formRef} action={formAction} className="flex min-w-0 flex-col gap-5">
        <input type="hidden" name="returnTo" value={returnTo} />
        {state.error ? (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>No se pudo registrar la cursada</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <CourseManualEnrollmentStudentFields
          institutionId={institutionId}
          userId={userId}
          personId={personId}
          studentId={studentId}
          setStudentId={setStudentId}
          isPending={isPending}
          courseId={courseId}
          handleCourseChange={setCourseId}
        />

        {loadingEligibility ? (
          <p role="status" className="text-muted-foreground text-sm">
            Consultando correlatividades…
          </p>
        ) : null}
        {needsOverride ? <PrerequisiteWarning requirements={missing} /> : null}
        {loadingOptions ? <CourseEnrollmentAssignmentSkeleton /> : null}
        {optionsError ? (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{optionsError}</AlertDescription>
          </Alert>
        ) : null}
        {options ? (
          <CourseEnrollmentAssignmentFields key={courseId} options={options} disabled={isPending} invalidDayIds={state.invalidDayIds} />
        ) : null}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button asChild type="button" variant="outline" size="lg">
            <Link href={returnTo}>Cancelar</Link>
          </Button>
          <Button type="submit" size="lg" disabled={isPending || !options || loadingOptions || loadingEligibility}>
            {needsOverride ? "Autorizar excepción" : registerLabel}
          </Button>
        </div>
      </ActionForm>
      {overrideForm ? (
        <PrerequisiteOverrideDialog
          courseName="Matrícula manual"
          missing={missing}
          loading={eligibility.isFetching}
          loadError={getErrorMessage(eligibility.error)}
          onClose={() => setOverrideForm(undefined)}
          onReload={() => void eligibility.refetch()}
          confirmLabel="Autorizar e inscribir"
          authorize={async (requestId, ids, reason) => {
            const result = await createManualEnrollmentWithOverrideAction(overrideForm, requestId, ids, reason);

            if (result.error) {
              await eligibility.refetch();
            } else {
              router.push(returnTo);
              setOverrideForm(undefined);
            }

            return result;
          }}
        />
      ) : null}
    </>
  );
}

function CourseEnrollmentAssignmentSkeleton(): ReactElement {
  return (
    <div className="grid min-w-0 gap-5" role="status" aria-label="Cargando clases y horarios">
      <section className="bg-muted/25 rounded-xl border p-5 md:p-6">
        <div className="-mx-5 flex items-center gap-3.5 border-b px-5 pb-5 md:-mx-6 md:px-6">
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
        </div>
        <div className="mt-5 grid gap-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-4 w-56 max-w-full" />
        </div>
      </section>

      <section className="bg-muted/25 rounded-xl border p-5 md:p-6">
        <div className="-mx-5 flex items-center gap-3.5 border-b px-5 pb-5 md:-mx-6 md:px-6">
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full max-w-sm" />
          </div>
        </div>
        <div className="bg-background mt-5 flex items-center gap-3 rounded-lg border p-4">
          <Skeleton className="size-4 shrink-0 rounded-sm" />
          <div className="grid gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </section>
    </div>
  );
}
