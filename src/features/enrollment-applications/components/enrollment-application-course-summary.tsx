import type { ReactElement } from "react";

import { Badge } from "@common/components/ui/badge";

import { formatStudyPlanNameWithPrefix } from "@features/academic/utils/study-plan-label.util";
import type { EnrollmentApplicationCourse } from "@features/enrollment-applications/types/enrollment-application-course.types";

const STATUS_LABELS: Record<EnrollmentApplicationCourse["status"], string> = {
  PENDING: "Pendiente",
  WAITLISTED: "En lista de espera",
  ENROLLED: "Inscripta",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
};

export function EnrollmentApplicationCourseSummary({ course }: { course: EnrollmentApplicationCourse }): ReactElement {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="min-w-0 font-semibold break-words">{course.academicSpaceName}</h3>
        <Badge variant={getCourseStatusVariant(course.status)}>{STATUS_LABELS[course.status]}</Badge>
      </div>
      <p className="text-muted-foreground mt-1 text-sm">
        {course.academicYear ? `Ciclo ${course.academicYear} · ` : ""}
        {formatStudyPlanNameWithPrefix(course)} · {course.academicLevelName ?? "Sin nivel"}
        {course.instrumentName ? ` · ${course.instrumentName}` : ""}
      </p>
      {course.status === "WAITLISTED" && course.waitlistNumber !== null ? (
        <p className="text-muted-foreground mt-1 text-sm">
          Número de ingreso a la lista de espera: <span className="font-medium">{course.waitlistNumber}</span>
          <span className="block">No indica tu posición actual.</span>
        </p>
      ) : null}
      {course.resolutionReasonText ? <p className="text-destructive mt-1 text-sm">{course.resolutionReasonText}</p> : null}
    </div>
  );
}

function getCourseStatusVariant(status: EnrollmentApplicationCourse["status"]): "success" | "destructive" | "outline" {
  switch (status) {
    case "ENROLLED":
      return "success";
    case "REJECTED":
      return "destructive";
    default:
      return "outline";
  }
}
