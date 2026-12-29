import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { confirmImport, validateImport } from "@features/data-imports/actions/data-import.actions";
import { DataImportWorkflow } from "@features/data-imports/components/data-import-workflow";
import type { ImportPreview } from "@features/data-imports/types/import-preview.types";

jest.mock("@features/data-imports/actions/data-import.actions", () => ({
  confirmImport: jest.fn(),
  validateImport: jest.fn(),
}));

const validationId = "71154f66-0c16-4ad0-81c5-0396ffb7a1e1";

function preview(): ImportPreview {
  return {
    type: "people-students",
    schemaVersion: 2,
    confirmable: true,
    validationId,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    counts: { totalRows: 1, validRows: 1, reusableRows: 0, errorRows: 0 },
    entityCounts: { peopleCreated: 1, studentsCreated: 1 },
    issues: [],
    rows: [
      {
        number: 7,
        action: "CREATE_PERSON_AND_STUDENT",
        values: ["01234567", "Juliana", "Pérez", "2000-01-01", "03534100000", "Argentina [ARG]", "juliana@example.test"],
      },
    ],
  };
}

function invalidPreview(): ImportPreview {
  return {
    ...preview(),
    confirmable: false,
    validationId: null,
    expiresAt: null,
    counts: { totalRows: 1, validRows: 0, reusableRows: 0, errorRows: 1 },
    issues: [{ sheet: "Personas", row: 7, field: "DNI", code: "DUPLICATE_DNI", message: "DNI repetido." }],
    rows: [],
  };
}

async function setup() {
  const user = userEvent.setup();
  render(<DataImportWorkflow type="people-students" />);
  await user.click(screen.getByRole("button", { name: "Importar" }));

  return user;
}

async function selectAndValidate(user: ReturnType<typeof userEvent.setup>, file: File) {
  await user.upload(screen.getByLabelText("Archivo .xlsx"), file);
  await user.click(screen.getByRole("button", { name: "Validar archivo" }));
}

test("shows only corrections after validation and clears the file when returning", async () => {
  jest.mocked(validateImport).mockResolvedValueOnce({ preview: invalidPreview() });
  const user = await setup();

  await selectAndValidate(user, new File(["a"], "invalid.xlsx"));
  await screen.findByRole("heading", { name: "Datos que requieren corrección" });
  expect(screen.getByText("DNI repetido.")).toBeInTheDocument();
  expect(screen.queryByRole("columnheader", { name: "Hoja" })).not.toBeInTheDocument();
  expect(screen.queryByText("Personas a crear")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Archivo .xlsx")).not.toBeInTheDocument();
  expect(within(screen.getByRole("dialog")).getAllByRole("button")).toEqual([screen.getByRole("button", { name: "Volver" })]);

  await user.click(screen.getByRole("button", { name: "Volver" }));
  expect(screen.getByLabelText("Archivo .xlsx")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Validar archivo" })).toBeDisabled();
  expect(screen.queryByText("invalid.xlsx")).not.toBeInTheDocument();
});

test("validates a corrected file and advances to the detailed summary", async () => {
  jest.mocked(validateImport).mockResolvedValueOnce({ preview: invalidPreview() }).mockResolvedValueOnce({ preview: preview() });
  const user = await setup();
  const file = new File(["clean"], "people.xlsx");

  await selectAndValidate(user, new File(["invalid"], "people-with-errors.xlsx"));
  await user.click(await screen.findByRole("button", { name: "Volver" }));
  await selectAndValidate(user, file);

  expect(await screen.findByRole("heading", { name: "Resumen de la importación" })).toBeInTheDocument();
  expect(screen.getByText("Personas a crear")).toBeInTheDocument();
  expect(within(screen.getByRole("table")).getByText("01234567")).toBeInTheDocument();
  expect(within(screen.getByRole("table")).getByText("Argentina [ARG]")).toBeInTheDocument();
  expect(validateImport).toHaveBeenCalledTimes(2);
  expect(jest.mocked(validateImport).mock.calls[1][2].get("file")).toBe(file);
});

test("offers available academic years and shows enrollment status and grades in the summary", async () => {
  jest.mocked(validateImport).mockResolvedValueOnce({
    preview: {
      ...preview(),
      type: "course-enrollments",
      entityCounts: { enrollmentsCreated: 1, gradesCreated: 2 },
      rows: [
        {
          number: 2,
          action: "CREATE_ENROLLMENT",
          values: ["Pérez, Juliana", "Guitarra", "Clase 1", "Lunes", "", "", "", "", "", "", "Aprobada", "Parcial", "8.5", "", "9,25"],
        },
      ],
    },
  });
  const user = userEvent.setup();
  render(<DataImportWorkflow type="course-enrollments" years={[2026, 2025]} />);
  await user.click(screen.getByRole("button", { name: "Importar" }));
  const year = screen.getByRole("combobox", { name: "Ciclo lectivo (opcional)" });
  expect(year).toHaveTextContent("Todos");
  year.focus();
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("option", { name: "2026" })).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "2025" })).toBeInTheDocument();
  await user.keyboard("{Escape}");

  await selectAndValidate(user, new File(["data"], "cursadas.xlsx"));
  expect(await screen.findByText("Notas a crear")).toBeInTheDocument();
  const table = within(screen.getByRole("table"));
  expect(table.getByRole("columnheader", { name: "Estudiante" })).toBeInTheDocument();
  expect(table.getByText("Aprobada")).toBeInTheDocument();
  expect(table.getByText("Parcial: 8.5")).toBeInTheDocument();
  expect(table.getByText("Evaluación 2: 9,25")).toBeInTheDocument();
});

test("confirms the same file directly from the summary and shows the result", async () => {
  jest.mocked(validateImport).mockResolvedValueOnce({ preview: preview() });
  jest.mocked(confirmImport).mockResolvedValueOnce({
    result: {
      runId: validationId,
      actorId: "responsable",
      type: "people-students",
      status: "SUCCEEDED",
      confirmedAt: "2026-12-28T20:00:00Z",
      entityCounts: { peopleCreated: 1, studentsCreated: 1 },
    },
  });
  const user = await setup();
  const file = new File(["original"], "people.xlsx");
  await selectAndValidate(user, file);
  await user.click(await screen.findByRole("button", { name: "Confirmar importación" }));

  expect(await screen.findByRole("heading", { name: "Importación completada" })).toBeInTheDocument();
  expect(within(screen.getByRole("dialog")).queryByText(/Responsable|Operación|2026|71154f66/i)).not.toBeInTheDocument();
  expect(screen.queryByText("Personas a crear")).not.toBeInTheDocument();
  const sent = jest.mocked(confirmImport).mock.calls[0][2];
  expect(sent.get("validationId")).toBe(validationId);
  expect(sent.get("file")).toBe(file);
});

test("keeps an expired or conflicting summary visible and offers revalidation", async () => {
  jest.mocked(validateImport).mockResolvedValueOnce({ preview: preview() });
  jest.mocked(confirmImport).mockResolvedValueOnce({ error: "Los datos cambiaron.", requiresValidation: true });
  const user = await setup();
  await selectAndValidate(user, new File(["original"], "people.xlsx"));
  await user.click(await screen.findByRole("button", { name: "Confirmar importación" }));

  expect(await within(screen.getByRole("dialog")).findByRole("alert")).toHaveTextContent("Los datos cambiaron.");
  expect(screen.queryByRole("button", { name: "Confirmar importación" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Validar de nuevo" })).toBeEnabled();
  expect(within(screen.getByRole("table")).getByText("Juliana")).toBeInTheDocument();
});
