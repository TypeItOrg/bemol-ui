import type { ReactElement } from "react";

import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";
import { formatEnrollmentApplicationDateTime } from "@features/enrollment-applications/utils/enrollment-application-date.util";

export function PrerequisiteOverrideHistory({ decisions }: { decisions: readonly PrerequisiteOverride[] }): ReactElement | null {
  if (decisions.length === 0) {
    return null;
  }

  return (
    <section className="grid gap-2 rounded-lg border p-4" aria-label="Excepciones autorizadas">
      <h3 className="font-semibold">Excepciones autorizadas</h3>
      <ul className="divide-y text-sm">
        {decisions.map((decision) => (
          <li key={decision.id} className="grid gap-1 py-2 first:pt-0 last:pb-0">
            <span className="font-medium">{decision.requirements.map((requirement) => requirement.academicSpaceName).join(", ")}</span>
            <p className="break-words whitespace-pre-wrap">{decision.reason}</p>
            <div className="text-muted-foreground flex flex-wrap gap-x-2">
              <span className="break-all">{decision.authorityName || decision.authorityPersonId}</span>
              <time dateTime={decision.authorizedAt}>{formatEnrollmentApplicationDateTime(decision.authorizedAt)}</time>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
