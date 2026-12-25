"use client";

import { useActionState, useState, type ReactElement } from "react";

import { CircleAlertIcon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@common/components/ui/alert-dialog";
import { Button } from "@common/components/ui/button";
import { safelyRunAction } from "@common/utils/safe-action.util";

import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { enrollApplicationCourseAction } from "@features/course-enrollments/actions/course-enrollment.actions";
import { enrollPlatformApplicationCourseAction } from "@features/course-enrollments/actions/platform-course-enrollment.actions";
import { COURSE_ENROLLMENT_MESSAGES } from "@features/course-enrollments/constants/course-enrollment.constants";
import { useCourseEnrollmentOptions } from "@features/course-enrollments/hooks/use-course-enrollment-options";
import { validateEnrollmentAssignment } from "@features/course-enrollments/utils/course-enrollment-assignment-validation.util";
import { hasEnrollmentCapacity } from "@features/course-enrollments/utils/course-enrollment-capacity.util";
import { ApplicationCourseAssignmentForm } from "@features/enrollment-applications/components/application-course-assignment-form";
import { PrerequisiteWarning } from "@features/enrollment-applications/components/enrollment-course-heading";
import { ENROLLMENT_MESSAGES } from "@features/enrollment-applications/constants/enrollment-messages.constants";
import { useApplicationPrerequisites } from "@features/enrollment-applications/hooks/use-application-prerequisites";
import { type EnrollmentApplicationCourseDialogProps } from "@features/enrollment-applications/types/enrollment-application-course-dialog-props.types";
import { remainingPrerequisites } from "@features/enrollment-applications/utils/prerequisite-override.util";

export function EnrollmentApplicationCourseDialog({
  applicationId,
  institutionId,
  scope = AcademicScope.INSTITUTIONAL,
  course,
  open,
  onOpenChange,
  onResolved,
  onReviewPrerequisites,
}: EnrollmentApplicationCourseDialogProps): ReactElement {
  const [optionsRevision, setOptionsRevision] = useState(0);

  const query = useCourseEnrollmentOptions({ courseId: course.courseId, institutionId, scope, enabled: open, revision: optionsRevision });

  const prerequisites = useApplicationPrerequisites(institutionId, applicationId, course.courseId, open && Boolean(onReviewPrerequisites));

  const missing =
    prerequisites.data && !prerequisites.isError ? remainingPrerequisites(prerequisites.data.eligibility, prerequisites.data.decisions) : [];

  const checkingPrerequisites = Boolean(onReviewPrerequisites && prerequisites.isPending);

  const warning = missing.length > 0 ? <PrerequisiteWarning requirements={missing} /> : undefined;

  const prerequisiteNotice = checkingPrerequisites ? (
    <p role="status" className="text-sm">
      Consultando correlatividades…
    </p>
  ) : (
    warning
  );

  const hasCapacity = query.options && hasEnrollmentCapacity(query.options);

  const options = hasCapacity ? query.options : undefined;

  const loadError = query.error ?? (query.options && !hasCapacity ? COURSE_ENROLLMENT_MESSAGES.COURSE_WITHOUT_CAPACITY : undefined);

  const [state, formAction, isPending] = useActionState<{ error?: string; invalidDayIds?: string[] }, FormData>(async (_previous, formData) => {
    if (checkingPrerequisites || missing.length > 0) {
      return { error: ENROLLMENT_MESSAGES.PREREQUISITE_REVIEW_REQUIRED };
    }

    if (!options) {
      return { error: loadError ?? COURSE_ENROLLMENT_MESSAGES.LOADING_ASSIGNMENTS };
    }

    const validation = validateEnrollmentAssignment(formData, options);

    if (!validation.ok) {
      return { error: validation.message, invalidDayIds: validation.invalidDayIds };
    }

    const result = await safelyRunAction(
      scope === AcademicScope.ADMIN && institutionId
        ? enrollPlatformApplicationCourseAction(institutionId, applicationId, course.applicationCourseId, course.version, formData)
        : enrollApplicationCourseAction(applicationId, course.applicationCourseId, course.version, formData),
      COURSE_ENROLLMENT_MESSAGES.MUTATION_UNAVAILABLE,
    );

    if (!result.error) {
      onOpenChange(false);
      onResolved();
    } else if (onReviewPrerequisites) {
      await prerequisites.refetch();
    }

    return result;
  }, {});

  if (!options && loadError) {
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <CircleAlertIcon className="text-destructive size-6" aria-hidden="true" />
            <AlertDialogTitle>No se puede iniciar la inscripción</AlertDialogTitle>
            <AlertDialogDescription aria-live="polite">{loadError}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" size="lg" onClick={() => onOpenChange(false)}>
              Entendido
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => (!isPending ? onOpenChange(nextOpen) : undefined)}>
      <AlertDialogContent className="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden sm:max-w-xl">
        <ApplicationCourseAssignmentForm
          formAction={formAction}
          course={course}
          isLoadingOptions={query.loading}
          state={state}
          options={options}
          optionsRevision={optionsRevision}
          isPending={isPending}
          prerequisiteNotice={prerequisiteNotice}
          disableConfirmation={checkingPrerequisites || missing.length > 0}
          onReviewPrerequisites={onReviewPrerequisites && (missing.length > 0 || prerequisites.isError) ? onReviewPrerequisites : undefined}
          onRefreshOptions={() => setOptionsRevision((value) => value + 1)}
          onOpenChange={onOpenChange}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}
