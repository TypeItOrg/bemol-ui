import type { ReactElement } from "react";

import { TableCell } from "@common/components/ui/table";

import { formatApprovedSpacePlan } from "@features/institutional-reports/utils/academic-report.util";

export function ReportSpaceCell({ name, plan }: { name: string; plan: Parameters<typeof formatApprovedSpacePlan>[0] }): ReactElement {
  return (
    <TableCell className="whitespace-normal">
      <div className="font-medium">{name}</div>
      <div className="text-muted-foreground text-xs text-pretty">{formatApprovedSpacePlan(plan)}</div>
    </TableCell>
  );
}
