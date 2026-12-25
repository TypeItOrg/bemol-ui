"use client";

import { useId, type ReactElement } from "react";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { Field, FieldLabel } from "@common/components/ui/field";

import { fetchDraftOverrideCourses } from "@features/enrollment-applications/services/prerequisite-override-client.service";
import type { EnrollmentCourseOption } from "@features/enrollment-applications/types/enrollment-course-option.types";

export function DraftPrerequisiteCoursePicker({
  institutionId,
  applicationId,
  onSelect,
}: {
  institutionId?: string;
  applicationId: string;
  onSelect: (course: EnrollmentCourseOption) => void;
}): ReactElement {
  const id = useId();

  return (
    <Field className="max-w-xl">
      <FieldLabel htmlFor={id}>Consultar correlatividades de un curso</FieldLabel>
      <AsyncDropdown<EnrollmentCourseOption>
        id={id}
        placeholder="Buscar curso del período"
        queryKey={["prerequisite-draft-courses", institutionId, applicationId]}
        fetchPage={(input) => fetchDraftOverrideCourses(applicationId, input)}
        getItemValue={(course) => course.courseId}
        getItemLabel={(course) =>
          [course.academicSpaceName, course.instrumentName, course.academicLevelName, course.academicYear].filter(Boolean).join(" · ")
        }
        onValueChange={(_value, course) => {
          if (course) {
            onSelect(course);
          }
        }}
      />
    </Field>
  );
}
