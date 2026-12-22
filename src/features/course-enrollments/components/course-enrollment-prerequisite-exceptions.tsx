import type { ReactElement } from "react";

import { ShieldAlertIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";

import { Detail, SectionHeader } from "@features/course-enrollments/components/course-enrollment-detail-items";
import type { PrerequisiteException } from "@features/course-enrollments/types/prerequisite-exception.types";
import { formatEnrollmentApplicationDate } from "@features/enrollment-applications/utils/enrollment-application-date.util";

export function CourseEnrollmentPrerequisiteExceptions({ exceptions }: { exceptions: PrerequisiteException[] }): ReactElement | null {
  if (exceptions.length === 0) {
    return null;
  }

  const first = exceptions[0];

  return (
    <section aria-labelledby="enrollment-exceptions-title" className="bg-muted/25 rounded-xl border p-5 md:p-6">
      <SectionHeader
        id="enrollment-exceptions-title"
        icon={ShieldAlertIcon}
        title="Excepción de correlatividades"
        description="Esta inscripción fue autorizada excepcionalmente pese al incumplimiento de correlatividades."
      />
      <div className="space-y-4 pt-5">
        <dl className="grid gap-5 sm:grid-cols-2">
          <Detail label="Responsable" value={first.authorityName} />
          <Detail label="Fecha de autorización" value={formatEnrollmentApplicationDate(first.authorizedAt)} />
        </dl>
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Motivo</p>
          <p className="mt-1 text-sm whitespace-pre-wrap">{first.reason}</p>
        </div>
        <div>
          <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Correlatividades exceptuadas</p>
          <ul className="space-y-2">
            {exceptions.map((item) => (
              <li key={item.id} className="bg-background flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                <span className="font-medium">{item.requiredAcademicSpaceName}</span>
                <Badge variant="outline">{item.requiredCondition === "PASSED" ? "Aprobada" : "Regularizada"}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
