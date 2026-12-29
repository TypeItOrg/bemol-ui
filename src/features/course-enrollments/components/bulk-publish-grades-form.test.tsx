import type { ReactElement } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { publishBulkInstitutionalGradesAction } from "@features/course-enrollments/actions/publish-bulk-grades.actions";
import { BulkPublishGradesDialog } from "@features/course-enrollments/components/bulk-publish-grades-dialog";
import { BulkPublishGradesForm } from "@features/course-enrollments/components/bulk-publish-grades-form";
import type { BulkPublishResult } from "@features/course-enrollments/types/bulk-publish-grades.types";
import type { PendingClassGrades } from "@features/course-enrollments/types/pending-class-grades.types";
import { GRADE_QUERY_ROOT } from "@features/course-enrollments/utils/course-enrollment-grade-query-keys.util";

jest.mock("@features/course-enrollments/actions/publish-bulk-grades.actions", () => ({
  publishBulkInstitutionalGradesAction: jest.fn(),
}));

const pendingClasses: PendingClassGrades[] = [
  { courseId: "course-1", courseName: "Lenguaje", classId: "class-1", classLabel: "Clase 1", pendingChanges: 2, affectedStudents: 2 },
  { courseId: "course-1", courseName: "Lenguaje", classId: "class-2", classLabel: "Clase 2", pendingChanges: 3, affectedStudents: 1 },
  { courseId: "course-2", courseName: "Piano", classId: "class-3", classLabel: "Clase 1", pendingChanges: 1, affectedStudents: 1 },
];

type FormProps = Parameters<typeof BulkPublishGradesForm>[0];

function renderForm(overrides: Partial<FormProps> = {}): FormProps & { invalidateSpy: jest.SpyInstance } {
  const queryClient = new QueryClient();
  const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");
  const props: FormProps = {
    classes: pendingClasses,
    isRefreshing: false,
    refreshError: null,
    onRefreshPendingClasses: jest.fn(),
    onOpenChange: jest.fn(),
    onPublished: jest.fn(),
    onPendingChange: jest.fn(),
    onReportAvailable: jest.fn(),
    ...overrides,
  };

  render(
    <QueryClientProvider client={queryClient}>
      <BulkPublishGradesForm {...props} />
    </QueryClientProvider>,
  );

  return { ...props, invalidateSpy };
}

it("publishes the whole selection in a single batch and closes on full success", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction.mockReset().mockResolvedValueOnce({
    publishedClasses: 3,
    publishedGrades: 6,
    deletedGrades: 0,
    results: [
      { classId: "class-1", status: "published", publishedGrades: 2, deletedGrades: 0, affectedStudents: 2 },
      { classId: "class-2", status: "published", publishedGrades: 3, deletedGrades: 0, affectedStudents: 1 },
      { classId: "class-3", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
    ],
  });

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  await waitFor(() => expect(props.onOpenChange).toHaveBeenCalledWith(false));

  expect(publishAction).toHaveBeenCalledTimes(1);
  expect([...publishAction.mock.calls[0][0]].sort()).toEqual(["class-1", "class-2", "class-3"]);
  expect(props.onPublished).toHaveBeenCalledTimes(1);
  expect(props.onRefreshPendingClasses).not.toHaveBeenCalled();
  expect(props.invalidateSpy).toHaveBeenCalledWith({ queryKey: GRADE_QUERY_ROOT });
  expect(props.onPendingChange).toHaveBeenCalledWith(true);
  expect(props.onPendingChange).toHaveBeenLastCalledWith(false);
});

it("splits selections larger than the batch limit and reports batch progress", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  const manyClasses: PendingClassGrades[] = Array.from({ length: 25 }, (_, index) => ({
    courseId: "course-1",
    courseName: "Lenguaje",
    classId: `class-${index + 1}`,
    classLabel: `Clase ${String(index + 1).padStart(2, "0")}`,
    pendingChanges: 1,
    affectedStudents: 1,
  }));

  let finishFirstBatch: ((value: BulkPublishResult) => void) | undefined;

  publishAction
    .mockReset()
    .mockImplementationOnce(
      () =>
        new Promise<BulkPublishResult>((resolve) => {
          finishFirstBatch = resolve;
        }),
    )
    .mockImplementation(async (batch: string[]) => ({
      publishedClasses: batch.length,
      publishedGrades: batch.length,
      deletedGrades: 0,
      affectedStudents: batch.length,
      results: batch.map((classId) => ({ classId, status: "published" as const, publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 })),
    }));

  const props = renderForm({ classes: manyClasses });

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  await waitFor(() => expect(screen.getByRole("button", { name: "Publicando… (lote 1 de 2)" })).toBeDisabled());
  expect(publishAction).toHaveBeenCalledTimes(1);

  const firstBatch = publishAction.mock.calls[0][0];

  expect(firstBatch).toHaveLength(20);
  expect(firstBatch).toEqual(manyClasses.slice(0, 20).map((entry) => entry.classId));

  if (!finishFirstBatch) {
    throw new Error("The first batch was not submitted");
  }

  finishFirstBatch({
    publishedClasses: firstBatch.length,
    publishedGrades: firstBatch.length,
    deletedGrades: 0,
    results: firstBatch.map((classId) => ({ classId, status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 })),
  });

  await waitFor(() => expect(props.onOpenChange).toHaveBeenCalledWith(false));

  expect(publishAction).toHaveBeenCalledTimes(2);
  expect(publishAction.mock.calls[1][0]).toEqual(manyClasses.slice(20).map((entry) => entry.classId));
});

it("keeps a per-class report, updates the system and refreshes pending classes on partial outcomes", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction.mockReset().mockResolvedValueOnce({
    publishedClasses: 1,
    publishedGrades: 2,
    deletedGrades: 0,
    failedClasses: 1,
    uncertainClasses: 1,
    uncertainClassIds: ["class-3"],
    results: [
      { classId: "class-1", status: "published", publishedGrades: 2, deletedGrades: 0, affectedStudents: 2 },
      { classId: "class-2", status: "failed", error: "La clase no se pudo publicar (HTTP 500)." },
      {
        classId: "class-3",
        status: "uncertain",
        error: "No se pudo confirmar la publicación. Verificá el estado antes de reintentar.",
      },
    ],
  });

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("Se publicaron 1 de 3 clases.")).toBeInTheDocument();
  expect(screen.getByText(/Cada clase se publica de forma independiente/)).toBeInTheDocument();
  expect(screen.getByText(/Lenguaje · Clase 1/)).toBeInTheDocument();
  expect(screen.getByText(/Lenguaje · Clase 2/)).toBeInTheDocument();
  expect(screen.getByText(/Piano · Clase 1/)).toBeInTheDocument();
  expect(screen.getByText(/Publicada — 2 notas publicadas/)).toBeInTheDocument();
  expect(screen.getByText(/Falló — La clase no se pudo publicar \(HTTP 500\)\./)).toBeInTheDocument();
  expect(screen.getByText(/Sin confirmar — No se pudo confirmar/)).toBeInTheDocument();

  expect(props.onOpenChange).not.toHaveBeenCalled();
  expect(props.onPublished).toHaveBeenCalledTimes(1);
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(props.invalidateSpy).toHaveBeenCalledWith({ queryKey: GRADE_QUERY_ROOT });
  expect(publishAction).toHaveBeenCalledTimes(1);
});

it("counts only classes with a confirmed response", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction.mockReset().mockResolvedValueOnce({
    publishedClasses: 3,
    publishedGrades: 99,
    results: [
      { classId: "class-1", status: "published", publishedGrades: 2, deletedGrades: 0, affectedStudents: 2 },
      { classId: "class-2", status: "uncertain", error: "Sin respuesta del servidor." },
      { classId: "class-3", status: "uncertain", error: "Sin respuesta del servidor." },
    ],
  });

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("Se publicaron 1 de 3 clases.")).toBeInTheDocument();
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(props.onOpenChange).not.toHaveBeenCalled();
});

it("does not retry uncertain classes automatically and allows a deliberate second attempt", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction
    .mockReset()
    .mockResolvedValueOnce({
      error: "No se pudo confirmar la publicación. Verificá el estado antes de reintentar.",
      uncertainClasses: 3,
      uncertainClassIds: ["class-1", "class-2", "class-3"],
      results: [
        { classId: "class-1", status: "uncertain", error: "Sin respuesta del servidor." },
        { classId: "class-2", status: "uncertain", error: "Sin respuesta del servidor." },
        { classId: "class-3", status: "uncertain", error: "Sin respuesta del servidor." },
      ],
    })
    .mockResolvedValueOnce({
      publishedClasses: 3,
      publishedGrades: 3,
      deletedGrades: 0,
      results: [
        { classId: "class-1", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
        { classId: "class-2", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
        { classId: "class-3", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
      ],
    });

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("No se pudo confirmar la publicación. Verificá el estado antes de reintentar.")).toBeInTheDocument();
  expect(publishAction).toHaveBeenCalledTimes(1);
  expect(props.onOpenChange).not.toHaveBeenCalled();
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(screen.getAllByText(/Sin confirmar — /)).toHaveLength(3);

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  await waitFor(() => expect(props.onOpenChange).toHaveBeenCalledWith(false));
  expect(publishAction).toHaveBeenCalledTimes(2);
});

it("marks the whole batch as uncertain when the action call itself fails", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction.mockReset().mockRejectedValueOnce(new Error("network"));

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("No se pudo confirmar la publicación. Verificá el estado antes de reintentar.")).toBeInTheDocument();
  expect(screen.getAllByText(/Sin confirmar — /)).toHaveLength(3);
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(props.onPublished).not.toHaveBeenCalled();
});

it("resets the selection when the refreshed pending list no longer contains it", async () => {
  const user = userEvent.setup();
  const baseProps = {
    isRefreshing: false,
    refreshError: null,
    onRefreshPendingClasses: jest.fn(),
    onOpenChange: jest.fn(),
    onPublished: jest.fn(),
    onPendingChange: jest.fn(),
    onReportAvailable: jest.fn(),
  };

  const queryClient = new QueryClient();
  const { rerender } = render(
    <QueryClientProvider client={queryClient}>
      <BulkPublishGradesForm {...baseProps} classes={pendingClasses} />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("combobox", { name: "Curso" }));
  await user.click(await screen.findByRole("option", { name: "Piano" }));
  await user.click(screen.getByRole("combobox", { name: "Clase" }));
  await user.click(await screen.findByRole("option", { name: "Clase 1 · 1 pendiente" }));

  expect(screen.getByText("1 cambio pendiente en la selección.")).toBeInTheDocument();

  rerender(
    <QueryClientProvider client={queryClient}>
      <BulkPublishGradesForm {...baseProps} classes={pendingClasses.slice(0, 2)} />
    </QueryClientProvider>,
  );

  await waitFor(() => expect(screen.getByRole("combobox", { name: "Curso" })).toHaveTextContent("Todos los cursos"));
  expect(screen.getByText("5 cambios pendientes en la selección.")).toBeInTheDocument();
});

it("marks a failed batch as uncertain and keeps publishing the remaining batches", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  const manyClasses: PendingClassGrades[] = Array.from({ length: 25 }, (_, index) => ({
    courseId: "course-1",
    courseName: "Lenguaje",
    classId: `class-${index + 1}`,
    classLabel: `Clase ${String(index + 1).padStart(2, "0")}`,
    pendingChanges: 1,
    affectedStudents: 1,
  }));

  publishAction
    .mockReset()
    .mockRejectedValueOnce(new Error("network"))
    .mockImplementation(async (batch: string[]) => ({
      publishedClasses: batch.length,
      publishedGrades: batch.length,
      deletedGrades: 0,
      affectedStudents: batch.length,
      results: batch.map((classId) => ({ classId, status: "published" as const, publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 })),
    }));

  const props = renderForm({ classes: manyClasses });

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("Se publicaron 5 de 25 clases.")).toBeInTheDocument();
  expect(publishAction).toHaveBeenCalledTimes(2);
  expect(publishAction.mock.calls[1][0]).toEqual(manyClasses.slice(20).map((entry) => entry.classId));
  expect(screen.getAllByText(/Sin confirmar — /)).toHaveLength(20);
  expect(screen.getAllByText(/Publicada — 1 nota publicada/)).toHaveLength(5);
  expect(props.onPublished).toHaveBeenCalledTimes(1);
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(props.onReportAvailable).toHaveBeenCalledTimes(1);
  expect(props.onOpenChange).not.toHaveBeenCalled();
});

it("renders an all-failed report without claiming success", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction.mockReset().mockResolvedValueOnce({
    error: "No se pudieron publicar las notas.",
    failedClasses: 3,
    results: [
      { classId: "class-1", status: "failed", error: "La clase no se pudo publicar (HTTP 500)." },
      { classId: "class-2", status: "failed", error: "La clase no se pudo publicar (HTTP 500)." },
      { classId: "class-3", status: "failed", error: "La clase no se pudo publicar (HTTP 500)." },
    ],
  });

  const props = renderForm();

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("Se publicaron 0 de 3 clases.")).toBeInTheDocument();
  expect(screen.getByText("No se pudieron publicar las notas.")).toBeInTheDocument();
  expect(screen.getAllByText(/Falló — La clase no se pudo publicar \(HTTP 500\)\./)).toHaveLength(3);
  expect(props.onOpenChange).not.toHaveBeenCalled();
  expect(props.onPublished).not.toHaveBeenCalled();
  expect(props.onRefreshPendingClasses).toHaveBeenCalledTimes(1);
  expect(props.invalidateSpy).not.toHaveBeenCalled();
});

it("sends only the still-pending classes on a deliberate retry after a refresh", async () => {
  const user = userEvent.setup();
  const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

  publishAction
    .mockReset()
    .mockResolvedValueOnce({
      publishedClasses: 1,
      publishedGrades: 2,
      deletedGrades: 0,
      failedClasses: 1,
      uncertainClasses: 1,
      uncertainClassIds: ["class-3"],
      results: [
        { classId: "class-1", status: "published", publishedGrades: 2, deletedGrades: 0, affectedStudents: 2 },
        { classId: "class-2", status: "failed", error: "La clase no se pudo publicar (HTTP 500)." },
        { classId: "class-3", status: "uncertain", error: "Sin respuesta del servidor." },
      ],
    })
    .mockResolvedValueOnce({
      publishedClasses: 2,
      publishedGrades: 2,
      deletedGrades: 0,
      results: [
        { classId: "class-2", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
        { classId: "class-3", status: "published", publishedGrades: 1, deletedGrades: 0, affectedStudents: 1 },
      ],
    });

  const baseProps = {
    isRefreshing: false,
    refreshError: null,
    onRefreshPendingClasses: jest.fn(),
    onOpenChange: jest.fn(),
    onPublished: jest.fn(),
    onPendingChange: jest.fn(),
    onReportAvailable: jest.fn(),
  };

  const queryClient = new QueryClient();
  const { rerender } = render(
    <QueryClientProvider client={queryClient}>
      <BulkPublishGradesForm {...baseProps} classes={pendingClasses} />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  expect(await screen.findByText("Se publicaron 1 de 3 clases.")).toBeInTheDocument();
  expect(baseProps.onRefreshPendingClasses).toHaveBeenCalledTimes(1);

  rerender(
    <QueryClientProvider client={queryClient}>
      <BulkPublishGradesForm {...baseProps} classes={pendingClasses.slice(1)} />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

  await waitFor(() => expect(baseProps.onOpenChange).toHaveBeenCalledWith(false));
  expect(publishAction).toHaveBeenCalledTimes(2);
  expect(publishAction.mock.calls[1][0]).not.toContain("class-1");
  expect([...publishAction.mock.calls[1][0]].sort()).toEqual(["class-2", "class-3"]);
});

describe("BulkPublishGradesDialog", () => {
  function jsonResponse(data: unknown): Response {
    return { ok: true, json: async () => data } as Response;
  }

  function renderDialog(open = true) {
    const queryClient = new QueryClient();
    const result = render(
      <QueryClientProvider client={queryClient}>
        <BulkPublishGradesDialog open={open} onOpenChange={() => undefined} onPublished={() => undefined} />
      </QueryClientProvider>,
    );

    return {
      ...result,
      rerender: (element: ReactElement) => result.rerender(<QueryClientProvider client={queryClient}>{element}</QueryClientProvider>),
    };
  }

  it("offers Todos options and enables class selection after choosing a course", async () => {
    const user = userEvent.setup();

    global.fetch = jest.fn().mockResolvedValue(jsonResponse(pendingClasses));

    renderDialog();

    const courseCombobox = await screen.findByRole("combobox", { name: "Curso" });

    expect(courseCombobox).toHaveTextContent("Todos los cursos");
    expect(screen.getByRole("combobox", { name: "Clase" })).toHaveTextContent("Todas las clases");
    expect(screen.getByText("Elegí un curso para filtrar por clase.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publicar notas (6)" })).toBeEnabled();

    await user.click(courseCombobox);
    await user.click(await screen.findByRole("option", { name: "Lenguaje" }));

    const classCombobox = screen.getByRole("combobox", { name: "Clase" });

    expect(classCombobox).toBeEnabled();
    expect(screen.queryByText("Elegí un curso para filtrar por clase.")).not.toBeInTheDocument();

    await user.click(classCombobox);
    await user.click(await screen.findByRole("option", { name: "Clase 2 · 3 pendientes" }));

    expect(screen.getByText("3 cambios pendientes en la selección.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publicar notas (3)" })).toBeEnabled();
  });

  it("shows empty state without pending classes", async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse([]));

    renderDialog();

    await waitFor(() => expect(screen.getByText("Sin cambios pendientes")).toBeInTheDocument());
    expect(await screen.findByRole("button", { name: "Publicar notas" })).toBeDisabled();
  });

  it("sums pending changes of the selection", async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse(pendingClasses));

    renderDialog();

    expect(await screen.findByText("6 cambios pendientes en la selección.")).toBeInTheDocument();
  });

  it("reloads pending classes on every open and ignores the previous open's late response", async () => {
    const updatedClasses = [
      { courseId: "course-2", courseName: "Piano", classId: "class-9", classLabel: "Clase 9", pendingChanges: 5, affectedStudents: 1 },
    ];

    let resolveFirst: ((response: Response) => void) | undefined;
    let resolveSecond: ((response: Response) => void) | undefined;

    global.fetch = jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveSecond = resolve;
          }),
      );

    const { rerender } = renderDialog();

    expect(screen.getByText(/Cargando clases con cambios/)).toBeInTheDocument();

    rerender(<BulkPublishGradesDialog open={false} onOpenChange={() => undefined} onPublished={() => undefined} />);

    rerender(<BulkPublishGradesDialog open onOpenChange={() => undefined} onPublished={() => undefined} />);

    expect(screen.getByText(/Cargando clases con cambios/)).toBeInTheDocument();
    expect(screen.queryByText("Todos los cursos")).not.toBeInTheDocument();

    resolveSecond?.(jsonResponse(updatedClasses));

    await waitFor(() => expect(screen.getByText("5 cambios pendientes en la selección.")).toBeInTheDocument());

    resolveFirst?.(jsonResponse(pendingClasses));

    await waitFor(() => expect(screen.getByText("5 cambios pendientes en la selección.")).toBeInTheDocument());
    expect(screen.queryByText("6 cambios pendientes en la selección.")).not.toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("shows a real load error with retry instead of an empty state", async () => {
    const user = userEvent.setup();

    global.fetch = jest.fn().mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce(jsonResponse(pendingClasses));

    renderDialog();

    await waitFor(() => expect(screen.getByText("No se pudieron cargar las clases con cambios. Reintentá.")).toBeInTheDocument());
    expect(screen.queryByText("Sin cambios pendientes")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("combobox", { name: "Curso" })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps an uncertain report visible when the automatic refresh finds no pending classes", async () => {
    const user = userEvent.setup();
    const publishAction = jest.mocked(publishBulkInstitutionalGradesAction);

    publishAction.mockReset().mockResolvedValueOnce({
      error: "No se pudo confirmar la publicación. Verificá el estado antes de reintentar.",
      uncertainClasses: 3,
      uncertainClassIds: ["class-1", "class-2", "class-3"],
      results: [
        { classId: "class-1", status: "uncertain", error: "Sin respuesta del servidor." },
        { classId: "class-2", status: "uncertain", error: "Sin respuesta del servidor." },
        { classId: "class-3", status: "uncertain", error: "Sin respuesta del servidor." },
      ],
    });

    global.fetch = jest.fn().mockResolvedValueOnce(jsonResponse(pendingClasses)).mockResolvedValueOnce(jsonResponse([]));

    renderDialog();

    await screen.findByRole("combobox", { name: "Curso" });

    await user.click(screen.getByRole("button", { name: /^Publicar notas/ }));

    expect(await screen.findByText("Se publicaron 0 de 3 clases.")).toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));

    expect(screen.getByText("Se publicaron 0 de 3 clases.")).toBeInTheDocument();
    expect(screen.getAllByText(/Sin confirmar — /)).toHaveLength(3);
    expect(screen.queryByText("Sin cambios pendientes")).not.toBeInTheDocument();
  });
});
