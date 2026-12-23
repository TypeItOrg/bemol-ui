"use client";

import type { ReactElement } from "react";

import { useRouter } from "next/navigation";

import { AsyncDropdown } from "@common/components/ui/async-dropdown";
import { Field, FieldLabel } from "@common/components/ui/field";

import { fetchCatalog } from "@features/course-enrollments/services/course-enrollment-catalog-client.service";
import type { StudentSummary } from "@features/course-enrollments/types/student-summary.types";

export function StudentTrajectorySelector({
  institutionId,
  academicYearId,
  studentId,
  selectedLabel,
}: {
  institutionId: string;
  academicYearId?: string;
  studentId?: string;
  selectedLabel?: string;
}): ReactElement {
  const router = useRouter();

  function handleSelect(nextStudentId: string | undefined): void {
    const params = new URLSearchParams({ report: "trajectory" });

    if (academicYearId) {
      params.set("academicYearId", academicYearId);
    }

    if (nextStudentId) {
      params.set("studentId", nextStudentId);
    }

    router.push(`/reports?${params}`);
  }

  return (
    <Field className="max-w-md min-w-0">
      <FieldLabel htmlFor="trajectory-student-id">Estudiante</FieldLabel>
      <AsyncDropdown<StudentSummary>
        id="trajectory-student-id"
        value={studentId}
        selectedLabel={selectedLabel}
        onValueChange={handleSelect}
        queryKey={["student-trajectory-students", institutionId]}
        fetchPage={(input) => fetchCatalog<StudentSummary>("students", input)}
        getItemValue={(student) => student.studentId}
        getItemLabel={(student) => `${student.lastName}, ${student.firstName} · ${student.documentNumber}`}
        placeholder="Seleccionar estudiante"
      />
    </Field>
  );
}
