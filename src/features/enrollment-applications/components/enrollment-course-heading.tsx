"use client";

import type { ReactElement, ReactNode } from "react";

import { UserRoundIcon, UsersRoundIcon } from "lucide-react";

import { FieldLabel } from "@common/components/ui/field";

import { ENROLLMENT_MESSAGES } from "@features/enrollment-applications/constants/enrollment-messages.constants";
import type { AcademicRequirement } from "@features/enrollment-applications/types/academic-requirement.types";
import type { EnrollmentCourseOption } from "@features/enrollment-applications/types/enrollment-course-option.types";

export function CourseHeading({ course, labelId }: { course: EnrollmentCourseOption; labelId: string }): ReactElement {
  const FormatIcon = course.format === "INDIVIDUAL" ? UserRoundIcon : UsersRoundIcon;

  return (
    <FieldLabel htmlFor={labelId} className="block min-w-0 flex-1 cursor-pointer space-y-1">
      <span className="block text-base leading-snug font-medium break-words">{course.academicSpaceName}</span>
      <span className="sr-only">{course.academicLevelName ?? "Sin nivel"}</span>
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-normal">
        <FormatIcon aria-hidden="true" className="size-3.5 shrink-0" />
        {course.format === "INDIVIDUAL" ? "Individual" : "Grupal"}
      </span>
    </FieldLabel>
  );
}

export function CourseWarnings({ course }: { course: EnrollmentCourseOption }): ReactElement {
  return (
    <>
      {course.eligibility && !course.eligibility.eligible ? (
        <PrerequisiteWarning requirements={course.eligibility.requirements.filter((item) => !item.satisfied)}>
          Este espacio no se puede solicitar hasta que las correlatividades estén cumplidas y registradas.
        </PrerequisiteWarning>
      ) : null}
      {!course.hasCapacity ? (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-400">
          {ENROLLMENT_MESSAGES.NO_CAPACITY_WARNING}
        </p>
      ) : null}
    </>
  );
}

export function PrerequisiteWarning({
  requirements,
  children,
}: {
  requirements: readonly AcademicRequirement[];
  children?: ReactNode;
}): ReactElement {
  return (
    <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
      <p className="font-medium">{ENROLLMENT_MESSAGES.ACADEMIC_REQUIREMENTS_PENDING}</p>
      <ul className="mt-1 list-inside list-disc">
        {requirements.map((item) => (
          <li key={item.prerequisiteId}>
            {item.academicSpaceName} · {item.requiredCondition === "PASSED" ? "Requiere aprobación" : "Requiere regularidad"}
          </li>
        ))}
      </ul>
      {children ? <p className="text-muted-foreground mt-1">{children}</p> : null}
    </div>
  );
}
