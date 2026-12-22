import type { ReactElement } from "react";

import Link from "next/link";

import { Button } from "@common/components/ui/button";

export function ReportBackToDashboard({ academicYearId }: { academicYearId?: string }): ReactElement {
  const href = academicYearId ? `/reports?${new URLSearchParams({ academicYearId })}` : "/reports";

  return (
    <div>
      <Button asChild variant="outline" size="lg">
        <Link href={href}>Volver</Link>
      </Button>
    </div>
  );
}
