"use client";

import { useActionState, useState, type ReactElement, type SetStateAction } from "react";

import Link from "next/link";

import { CircleAlertIcon } from "lucide-react";

import { ActionForm } from "@common/components/action-form";
import { Alert, AlertDescription, AlertTitle } from "@common/components/ui/alert";
import { Button } from "@common/components/ui/button";
import { Skeleton } from "@common/components/ui/skeleton";
import { useActionFormErrorFocus } from "@common/hooks/use-action-form-error-focus";

import { createManualCourseEnrollmentAction } from "@features/course-enrollments/actions/course-enrollment.actions";
import { CourseEnrollmentAssignmentFields } from "@features/course-enrollments/components/course-enrollment-assignment-fields";
import { CourseEnrollmentPrerequisiteExceptionFields } from "@features/course-enrollments/components/course-enrollment-prerequisite-exception-fields";
import { CourseManualEnrollmentStudentFields } from "@features/course-enrollments/components/course-manual-enrollment-student-fields";
import { COURSE_ENROLLMENT_MESSAGES } from "@features/course-enrollments/constants/course-enrollment.constants";
import { useCourseEnrollmentEligibility } from "@features/course-enrollments/hooks/use-course-enrollment-eligibility";
import { useCourseEnrollmentOptions } from "@features/course-enrollments/hooks/use-course-enrollment-options";
import type { ManualEnrollmentCacheScope } from "@features/course-enrollments/types/manual-enrollment-cache-scope.types";
import { validateEnrollmentAssignment } from "@features/course-enrollments/utils/course-enrollment-assignment-validation.util";

type CourseManualEnrollmentFormProps = ManualEnrollmentCacheScope & {
  returnTo: string;
  canAuthorizePrerequisiteException?: boolean;
};

export function CourseManualEnrollmentForm({
  institutionId,
  userId,
  personId,
  returnTo,
  canAuthorizePrerequisiteException = false,
}: CourseManualEnrollmentFormProps): ReactElement {
  const [studentId, setStudentId] = useState<string>();

  const [courseId, setCourseId] = useState("");

  const [authorizeException, setAuthorizeException] = useState(false);

  const [exceptionReason, setExceptionReason] = useState("");

  const { options, error: optionsError, loading: loadingOptions } = useCourseEnrollmentOptions({ courseId });

  const { eligibility, error: eligibilityError, loading: loadingEligibility } = useCourseEnrollmentEligibility({ studentId, courseId });

  const hasUnmetPrerequisites = Boolean(eligibility && !eligibility.eligible);

  const isPrerequisiteBlocked = hasUnmetPrerequisites && (!canAuthorizePrerequisiteException || !authorizeException || !exceptionReason.trim());

  function handleStudentChange(next: SetStateAction<string | undefined>): void {
    setStudentId(next);
    setAuthorizeException(false);
    setExceptionReason("");
  }

  function handleCourseChange(nextCourseId: string): void {
    setCourseId(nextCourseId);
    setAuthorizeException(false);
    setExceptionReason("");
  }

  const [state, formAction, isPending] = useActionState<{ error?: string; invalidDayIds?: string[] }, FormData>(async (_previous, formData) => {
    if (!options || loadingOptions) {
      return { error: optionsError ?? COURSE_ENROLLMENT_MESSAGES.LOADING_ASSIGNMENTS };
    }

    if (hasUnmetPrerequisites) {
      if (!canAuthorizePrerequisiteException || !authorizeException) {
        return { error: COURSE_ENROLLMENT_MESSAGES.PREREQUISITE_EXCEPTION_REQUIRED };
      }

      if (!exceptionReason.trim()) {
        return { error: COURSE_ENROLLMENT_MESSAGES.PREREQUISITE_EXCEPTION_REASON_REQUIRED };
      }
    }

    const validation = validateEnrollmentAssignment(formData, options);

    if (!validation.ok) {
      return { error: validation.message, invalidDayIds: validation.invalidDayIds };
    }

    return createManualCourseEnrollmentAction(formData);
  }, {});

  const formRef = useActionFormErrorFocus(state, isPending);

  return (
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
        setStudentId={handleStudentChange}
        isPending={isPending}
        courseId={courseId}
        handleCourseChange={handleCourseChange}
      />

      {studentId && courseId ? (
        <CourseEnrollmentPrerequisiteExceptionFields
          eligibility={eligibility}
          loading={loadingEligibility}
          error={eligibilityError}
          canAuthorizeException={canAuthorizePrerequisiteException}
          authorizeException={authorizeException}
          onAuthorizeExceptionChange={setAuthorizeException}
          reason={exceptionReason}
          onReasonChange={setExceptionReason}
          disabled={isPending}
        />
      ) : null}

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
        <Button type="submit" size="lg" disabled={isPending || !options || loadingOptions || loadingEligibility || isPrerequisiteBlocked}>
          {isPending ? "Registrando…" : "Registrar cursada"}
        </Button>
      </div>
    </ActionForm>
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
