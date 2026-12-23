import type { ReactElement } from "react";

import { TableCell } from "@common/components/ui/table";

import type { AuditEvent } from "@features/platform-audit/types/audit-event.types";

export function AuditVisitorCell({ event }: { event: AuditEvent }): ReactElement {
  const { visitorEmail, ip } = event.details;

  if (typeof visitorEmail !== "string") {
    return <TableCell className="text-muted-foreground">No corresponde</TableCell>;
  }

  return (
    <TableCell className="max-w-64 break-all whitespace-normal">
      <div className="font-medium">{visitorEmail}</div>
      <div className="text-muted-foreground text-xs tabular-nums">{typeof ip === "string" ? ip : "Sin dirección IP"}</div>
    </TableCell>
  );
}
