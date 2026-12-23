import { render, screen } from "@testing-library/react";

import { AuditEventDetail } from "@features/platform-audit/components/audit-event-detail";
import { AuditEventsTable } from "@features/platform-audit/components/audit-events-table";
import type { AuditEvent } from "@features/platform-audit/types/audit-event.types";

jest.mock("@common/components/ui/data-table-navigation", () => ({
  useDataTableNavigation: () => ({ isPending: false, navigate: jest.fn() }),
}));
const blocked: AuditEvent = {
  id: "contacto",
  actorKind: "ANONYMOUS",
  actorId: null,
  actorName: null,
  subjectPersonId: null,
  subjectName: null,
  institutionId: null,
  institutionName: null,
  action: "EMAIL_BLOCKED",
  actionLabel: "Envío de correo bloqueado",
  entityType: "EMAIL",
  entityLabel: "Correo",
  entityId: "correo",
  actedOnBehalf: false,
  requestId: null,
  origin: "MAIL_DELIVERY",
  occurredAt: "2026-12-23T12:00:00Z",
  details: {
    recipient: "equipo@example.test",
    mailType: "Contacto desde la landing",
    visitorEmail: "ana@example.test",
    ip: "203.0.113.20",
    userAgent: "Navegador de prueba",
    blockReason: "Demasiados intentos desde la misma conexión en 24 horas",
  },
};

const recovery: AuditEvent = {
  ...blocked,
  id: "recuperacion",
  action: "EMAIL_SENT",
  details: { recipient: "luis@example.test", mailType: "Recuperación de contraseña" },
};

const data = { items: [blocked, recovery], page: 0, size: 20, totalItems: 2, totalPages: 1 };

it("muestra quién dejó su correo, desde qué dirección IP y si se bloqueó", () => {
  render(<AuditEventsTable data={data} hasFilters={false} mailView />);

  expect(screen.getByRole("columnheader", { name: "Solicitado por" })).toBeInTheDocument();
  expect(screen.getByText("ana@example.test")).toBeInTheDocument();
  expect(screen.getByText("203.0.113.20")).toBeInTheDocument();
  expect(screen.getByText("Bloqueado")).toBeInTheDocument();
  expect(screen.getByText("No corresponde")).toBeInTheDocument();
});

it("no agrega la columna en la actividad de una institución", () => {
  render(<AuditEventsTable data={{ ...data, items: [recovery] }} hasFilters={false} mailView showInstitution={false} />);

  expect(screen.queryByRole("columnheader", { name: "Solicitado por" })).not.toBeInTheDocument();
});

it("detalla el navegador y el motivo del bloqueo", () => {
  const { rerender } = render(<AuditEventDetail event={blocked} returnTo="/emails" />);

  for (const text of ["Bloqueado antes de enviarse", "203.0.113.20", "Navegador de prueba", String(blocked.details.blockReason)]) {
    expect(screen.getByText(text)).toBeInTheDocument();
  }

  expect(screen.queryByText(/No se realizan reintentos/)).not.toBeInTheDocument();

  rerender(<AuditEventDetail event={recovery} returnTo="/emails" />);
  expect(screen.queryByText("Dirección IP")).not.toBeInTheDocument();
});
