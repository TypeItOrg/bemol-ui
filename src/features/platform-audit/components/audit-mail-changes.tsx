import type { ReactElement } from "react";

import { DETAIL_LABEL_CLASS_NAME } from "@common/constants/detail-label.constants";

import type { AuditEvent } from "@features/platform-audit/types/audit-event.types";

const MAIL_RESULTS: Readonly<Record<string, string>> = {
  EMAIL_SENT: "Aceptado por el servidor de correo",
  EMAIL_FAILED: "Envío fallido",
  EMAIL_BLOCKED: "Bloqueado antes de enviarse",
};

export function AuditMailChanges({ event }: { event: AuditEvent }): ReactElement {
  const { visitorEmail, ip, userAgent, blockReason } = event.details;

  const fields = [
    { label: "Tipo de correo", value: event.details.mailType },
    { label: "Destinatario", value: event.details.recipient },
    { label: "Resultado", value: MAIL_RESULTS[event.action] },
    ...(visitorEmail
      ? [
          { label: "Correo que dejó", value: visitorEmail },
          { label: "Dirección IP", value: ip },
          { label: "Navegador", value: userAgent },
        ]
      : []),
    ...(blockReason ? [{ label: "Motivo del bloqueo", value: blockReason }] : []),
  ];

  return (
    <div className="space-y-5">
      <dl className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className={DETAIL_LABEL_CLASS_NAME}>{label}</dt>
            <dd className="mt-1 text-sm break-words">{typeof value === "string" ? value : "No registrado"}</dd>
          </div>
        ))}
      </dl>
      {event.action === "EMAIL_FAILED" ? (
        <p className="text-muted-foreground text-sm">No se pudo confirmar el envío. No se realizan reintentos automáticos.</p>
      ) : null}
    </div>
  );
}
