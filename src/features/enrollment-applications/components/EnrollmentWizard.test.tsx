import type { ComponentProps } from "react";

import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  updateEnrollmentDraftAction,
  submitEnrollmentApplicationAction,
  cancelEnrollmentApplicationAction,
} from "@features/enrollment-applications/actions/enrollment-application.actions";
import { EnrollmentWizard } from "@features/enrollment-applications/components/EnrollmentWizard";
import {
  CONFIGURED_APPLICATION,
  configuredForm,
  FORM_QUESTIONS,
  formTestId,
} from "@features/enrollment-applications/test-utils/enrollment-form-fixtures";
import type { EnrollmentApplicationResponse } from "@features/enrollment-applications/types/enrollment-application-response.types";
import type { EnrollmentCourseOption } from "@features/enrollment-applications/types/enrollment-course-option.types";

import { renderWithQueryClient as render } from "@/../test/utils/render-with-query-client";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => "/self-service/person-1/enrollment-applications/app-1",
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock("@features/enrollment-applications/actions/enrollment-application.actions", () => ({
  updateEnrollmentDraftAction: jest.fn(),
  submitEnrollmentApplicationAction: jest.fn(),
  cancelEnrollmentApplicationAction: jest.fn(),
}));

jest.mock("@features/enrollment-applications/actions/documentation.actions", () => ({
  mutateDocument: jest.fn(),
}));

const updateAction = jest.mocked(updateEnrollmentDraftAction);
const submitAction = jest.mocked(submitEnrollmentApplicationAction);
const cancelAction = jest.mocked(cancelEnrollmentApplicationAction);

const COURSE_OPTION: EnrollmentCourseOption = {
  courseId: "00000000-0000-4000-8000-000000000001",
  studyPlanSpaceId: "00000000-0000-4000-8000-000000000002",
  academicSpaceName: "Práctica de Conjunto",
  academicLevelName: null,
  studyPlanName: "Plan 2026",
  trainingPathName: "Guitarra",
  format: "GRUPAL",
  instrumentId: null,
  instrumentName: null,
  academicYear: 2026,
  eligibility: { eligible: true, requirements: [] },
  hasCapacity: true,
};

const BASE: EnrollmentApplicationResponse = {
  applicationId: "app-1",
  institutionId: "inst-1",
  personId: "person-1",
  academicYearId: "year-1",
  enrollmentPeriodId: "period-1",
  status: "DRAFT",
  isEditable: true,
  data: {},
  createdAt: "2026-03-01T10:00:00Z",
  updatedAt: "2026-03-01T10:00:00Z",
};

const COMPLETE_DRAFT: EnrollmentApplicationResponse = {
  ...BASE,
  data: {
    careerSelection: { trainingPathId: "00000000-0000-4000-8000-000000000003" },
    courses: [{ courseId: "00000000-0000-4000-8000-000000000001", preferredTeacherId: null }],
    personalData: {
      firstName: "Lucas",
      lastName: "Mendoza",
      documentNumber: "42111222",
      birthDate: "1990-04-10",
      phoneNumber: "3534999888",
      nationalityCountry: { id: "019e18e4-c93b-7583-90a6-0e9410ce3ad3", name: "Argentina", isoCode: "ARG" },
      email: "lucas@example.com",
    },
    academicBackground: {
      currentlyStudying: false,
      educationLevel: "SECONDARY",
      schoolOrigin: "Colegio Nacional",
      currentGradeYear: null,
      levelCompleted: null,
      secondaryCompleted: true,
      secondaryDegreeTitle: null,
    },
    healthInclusion: { receivesReasonableAdjustments: false },
    responsible: {},
    preference: { preferredShift: "MORNING", allowsImageUse: true, isReenrolling: false },
    attachments: [
      {
        id: "a1",
        requirementId: "00000000-0000-4000-8000-000000000004",
        originalFileName: "dni-f.png",
      },
      {
        id: "a2",
        requirementId: "00000000-0000-4000-8000-000000000005",
        originalFileName: "dni-d.png",
      },
      {
        id: "a3",
        requirementId: "00000000-0000-4000-8000-000000000006",
        originalFileName: "foto.png",
      },
    ],
  },
};

function renderWizard(props: Partial<ComponentProps<typeof EnrollmentWizard>> = {}): ReturnType<typeof render> {
  return render(<EnrollmentWizard initialApplication={BASE} initialCourseOptions={[COURSE_OPTION]} {...props} />);
}

async function confirmSubmission(): Promise<void> {
  fireEvent.click(screen.getByRole("button", { name: "Enviar inscripción" }));
  const dialog = await screen.findByRole("alertdialog");
  await act(async () => {
    fireEvent.click(within(dialog).getByRole("button", { name: "Enviar inscripción" }));
  });
}

describe("EnrollmentWizard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    updateAction.mockResolvedValue({ application: BASE });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("autosaves the draft after the applicant edits a field", async () => {
    jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    renderWizard();

    await screen.findByLabelText(/^nombre/i);
    await user.click(screen.getByRole("tab", { name: /escolaridad/i }));
    await user.click(screen.getByRole("combobox", { name: /actualmente asistís/i }));
    await user.click(screen.getByRole("option", { name: "Sí" }));
    await user.click(screen.getByRole("combobox", { name: /nivel educativo actual/i }));
    await user.click(screen.getByRole("option", { name: /secundari/i }));
    const schoolInput = await screen.findByLabelText(/institución educativa actual/i);
    updateAction.mockClear();

    fireEvent.change(schoolInput, { target: { value: "Colegio Nacional" } });

    act(() => jest.advanceTimersByTime(799));
    expect(updateAction).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(1));
    await waitFor(() => expect(updateAction).toHaveBeenCalledTimes(1));
    const [applicationId, payload, personId] = updateAction.mock.calls[0];
    expect(applicationId).toBe("app-1");
    expect(personId).toBe("person-1");
    expect(payload.data.academicBackground?.schoolOrigin).toBe("Colegio Nacional");
    expect(await screen.findByText("Borrador guardado")).toBeInTheDocument();
  });

  it("blocks submission, jumps back to the personal data tab and focuses the first invalid field when required fields are missing", async () => {
    renderWizard();

    await screen.findByLabelText(/^nombre/i);
    await userEvent.click(screen.getByRole("tab", { name: /preferencias/i }));
    await confirmSubmission();

    expect(await screen.findByText("Campos obligatorios incompletos")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /datos personales/i })).toHaveAttribute("data-state", "active");
    expect(submitAction).not.toHaveBeenCalled();

    // The "personal" tab remounts its inputs when navigated back to, so the
    // focused element must be re-queried rather than reusing the stale node.
    const refocusedFirstNameInput = await screen.findByLabelText(/^nombre/i);
    await waitFor(() => expect(refocusedFirstNameInput).toHaveFocus());
    expect(refocusedFirstNameInput).toHaveAttribute("aria-invalid", "true");
  });

  it("submits the application when every required field is present", async () => {
    updateAction.mockResolvedValue({ application: COMPLETE_DRAFT });
    submitAction.mockResolvedValue({ application: { ...COMPLETE_DRAFT, status: "SUBMITTED" } });

    renderWizard({ initialApplication: COMPLETE_DRAFT });

    await screen.findByDisplayValue("Lucas");
    await userEvent.click(screen.getByRole("tab", { name: /preferencias/i }));
    await confirmSubmission();

    await waitFor(() => expect(submitAction).toHaveBeenCalledWith("app-1", "person-1", 0));
    expect(await screen.findByText("Enviada")).toBeVisible();
    expect(screen.getByText("Lucas Mendoza")).toBeVisible();
    expect(screen.queryByRole("tab", { name: /datos personales/i })).not.toBeInTheDocument();
  });

  it("cancels the draft after the applicant confirms the dialog", async () => {
    cancelAction.mockResolvedValue({ application: { ...BASE, status: "CANCELLED" } });

    renderWizard();

    await screen.findByLabelText(/^nombre/i);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar inscripción" }));

    await waitFor(() => expect(cancelAction).toHaveBeenCalledWith("app-1", "person-1"));
    expect(await screen.findByText("Cancelada")).toBeVisible();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /datos personales/i })).not.toBeInTheDocument();
  });

  it("does not render responsible tab for adult applicant", async () => {
    renderWizard({ initialApplication: COMPLETE_DRAFT });

    await screen.findByLabelText(/^nombre/i);
    expect(screen.queryByRole("tab", { name: /representante/i })).not.toBeInTheDocument();
  });

  it("renders responsible tab when applicant is a minor (< 18)", async () => {
    renderWizard({
      initialApplication: {
        ...BASE,
        data: {
          personalData: {
            ...BASE.data.personalData,
            birthDate: "2015-05-12",
          },
        },
      },
    });

    await screen.findByLabelText(/^nombre/i);
    expect(screen.getByRole("tab", { name: /representante/i })).toBeInTheDocument();
  });

  it("keeps the training path outside the editable wizard", async () => {
    renderWizard({
      initialApplication: {
        ...BASE,
        data: { careerSelection: { trainingPathId: "tp-1" } },
      },
    });

    expect(screen.queryByRole("tab", { name: /trayecto formativo/i })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /cursos/i })).toBeInTheDocument();
  });
  it("preserves saved courses and teacher preferences outside the loaded catalog page", async () => {
    jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const courses = [
      {
        courseId: "00000000-0000-4000-8000-000000000099",
        preferredTeacherId: "00000000-0000-4000-8000-000000000098",
      },
    ];
    renderWizard({
      initialApplication: { ...COMPLETE_DRAFT, data: { ...COMPLETE_DRAFT.data, courses } },
    });
    await screen.findByLabelText(/^nombre/i);
    await user.click(screen.getByRole("tab", { name: /escolaridad/i }));
    updateAction.mockClear();

    fireEvent.change(screen.getByLabelText(/última institución educativa/i), {
      target: { value: "Otro colegio" },
    });

    act(() => jest.advanceTimersByTime(800));
    await waitFor(() => expect(updateAction).toHaveBeenCalledTimes(1));
    expect(updateAction.mock.calls[0][0]).toBe("app-1");
    expect(updateAction.mock.calls[0][1].data.courses).toEqual(courses);
    expect(updateAction.mock.calls[0][1].data.academicBackground?.schoolOrigin).toBe("Otro colegio");
    expect(await screen.findByText("Borrador guardado")).toBeInTheDocument();
  });

  it("keeps the autosave deadline across unrelated renders and does not resave an unchanged draft", async () => {
    jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWizard({ initialApplication: COMPLETE_DRAFT });
    await user.click(screen.getByRole("tab", { name: /escolaridad/i }));
    fireEvent.change(screen.getByLabelText(/última institución educativa/i), { target: { value: "Colegio corregido" } });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });
    expect(updateAction).not.toHaveBeenCalled();
    await user.click(screen.getByRole("tab", { name: /salud/i }));
    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    expect(updateAction).toHaveBeenCalledTimes(1);
    expect(updateAction.mock.calls[0][1].data.academicBackground?.schoolOrigin).toBe("Colegio corregido");
    expect(updateAction.mock.calls[0][1].data.personalData?.birthDate).toBe("1990-04-10");

    await act(async () => {
      jest.advanceTimersByTime(2400);
    });

    expect(updateAction).toHaveBeenCalledTimes(1);
  });

  it("discards the previous applicant's draft and queued autosave when changing applications", async () => {
    jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const { rerender } = renderWizard({ initialApplication: COMPLETE_DRAFT });
    await user.click(screen.getByRole("tab", { name: /escolaridad/i }));
    fireEvent.change(screen.getByLabelText(/última institución educativa/i), { target: { value: "Edición sin guardar" } });
    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    rerender(
      <EnrollmentWizard
        initialApplication={{
          ...COMPLETE_DRAFT,
          applicationId: "app-2",
          data: {
            ...COMPLETE_DRAFT.data,
            personalData: { ...COMPLETE_DRAFT.data.personalData, firstName: "Ana" },
            academicBackground: { ...COMPLETE_DRAFT.data.academicBackground, schoolOrigin: "Escuela de Ana" },
          },
        }}
        initialCourseOptions={[COURSE_OPTION]}
      />,
    );

    expect(screen.getByLabelText(/^nombre/i)).toHaveValue("Ana");
    await user.click(screen.getByRole("tab", { name: /escolaridad/i }));
    expect(screen.getByLabelText(/última institución educativa/i)).toHaveValue("Escuela de Ana");
    await act(async () => {
      jest.advanceTimersByTime(1600);
    });

    expect(updateAction).not.toHaveBeenCalled();
  });
  it("requires cancellation confirmation, locks the pending dialog and preserves the draft after failure until an explicit retry", async () => {
    let finish!: (result: Awaited<ReturnType<typeof cancelEnrollmentApplicationAction>>) => void;
    const pending = new Promise<Awaited<ReturnType<typeof cancelEnrollmentApplicationAction>>>((resolve) => {
      finish = resolve;
    });
    cancelAction
      .mockReset()
      .mockReturnValueOnce(pending)
      .mockResolvedValueOnce({ application: { ...COMPLETE_DRAFT, status: "CANCELLED" } });
    const user = userEvent.setup();
    renderWizard({ initialApplication: COMPLETE_DRAFT });

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(cancelAction).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancelar inscripción" }));

    await waitFor(() => expect(cancelAction).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Cancelando…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Conservar borrador" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Conservar borrador" }));
    expect(screen.getByRole("alertdialog")).toBeVisible();
    await act(async () => {
      finish({ error: "No se pudo cancelar todavía." });
    });

    expect(await screen.findByText("No se pudo cancelar todavía.")).toBeVisible();
    expect(screen.getByRole("alertdialog")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Conservar borrador" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^nombre/i)).toHaveValue("Lucas");
    expect(cancelAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancelar inscripción" }));

    expect(await screen.findByText("Cancelada")).toBeVisible();
    expect(cancelAction).toHaveBeenCalledTimes(2);
  });
});

describe("configured EnrollmentWizard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    updateAction.mockResolvedValue({ application: { ...CONFIGURED_APPLICATION, draftRevision: 5 } });
    submitAction.mockResolvedValue({ application: { ...CONFIGURED_APPLICATION, status: "SUBMITTED", draftRevision: 5 } });
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("uses the pinned section order, removes replaced blocks and flushes dynamic answers before submission", async () => {
    const definition = configuredForm();
    definition.sections = [definition.sections.at(-1)!, ...definition.sections.slice(0, -1)];
    renderWizard({ initialApplication: { ...CONFIGURED_APPLICATION, formDefinition: definition } });
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "1. Preguntas de la institución",
      "2. PERSONAL_DATA",
      "3. ACADEMIC_SELECTION",
    ]);
    expect(screen.getByLabelText(/Instrumento disponible/)).toHaveValue("Guitarra");
    fireEvent.change(screen.getByLabelText(/Instrumento disponible/), { target: { value: "Piano" } });
    await userEvent.click(screen.getByRole("tab", { name: /ACADEMIC_SELECTION/ }));
    await confirmSubmission();
    await waitFor(() => expect(submitAction).toHaveBeenCalledWith(CONFIGURED_APPLICATION.applicationId, CONFIGURED_APPLICATION.personId, 5));
    expect(updateAction.mock.calls.at(-1)?.[1]).toMatchObject({ expectedRevision: 4, data: { customAnswers: { [formTestId(101)]: "Piano" } } });
    const sent = JSON.parse(JSON.stringify(updateAction.mock.calls.at(-1)?.[1].data));
    expect(sent).not.toHaveProperty("academicBackground");
    expect(sent).not.toHaveProperty("healthInclusion");
    expect(sent).not.toHaveProperty("preference");
  });

  it("hides inactive section wrappers without unmounting the documentation snapshot", async () => {
    const { container } = renderWizard({
      initialApplication: {
        ...CONFIGURED_APPLICATION,
        canReadAttachments: true,
        documents: [
          {
            id: formTestId(601),
            name: "Documento solicitado",
            instructions: "",
            level: "OPTIONAL",
            allowedFormats: ["application/pdf"],
            displayOrder: 0,
            canUpload: false,
          },
        ],
      },
    });
    const wrappers = () => [...container.querySelectorAll("fieldset")].filter((element) => element.querySelector("[role=tabpanel]"));
    expect(wrappers().filter((element) => !element.hidden)).toHaveLength(1);
    const documentation = container.querySelector('[role="region"][aria-label="Documentación"]')!;
    expect(documentation).not.toBeVisible();
    expect(documentation.closest("fieldset")).toHaveAttribute("hidden");

    await userEvent.click(screen.getByRole("tab", { name: /DOCUMENTATION/ }));
    expect(screen.getByRole("region", { name: "Documentación" })).toBe(documentation);
    expect(documentation).toBeVisible();
    expect(wrappers().filter((element) => !element.hidden)).toHaveLength(1);

    await userEvent.click(screen.getByRole("tab", { name: /Preguntas de la institución/ }));
    expect(container.querySelector('[role="region"][aria-label="Documentación"]')).toBe(documentation);
    expect(documentation).not.toBeVisible();
    expect(documentation.closest("fieldset")).toHaveAttribute("hidden");
    expect(wrappers().filter((element) => !element.hidden)).toHaveLength(1);
  });

  it("shows only shift when preferences were replaced with the standalone block", async () => {
    renderWizard({ initialApplication: { ...CONFIGURED_APPLICATION, formDefinition: configuredForm(FORM_QUESTIONS, ["PREFERRED_SHIFT"]) } });
    await userEvent.click(screen.getByRole("tab", { name: /PREFERRED_SHIFT/ }));
    expect(screen.getByRole("combobox", { name: /Turno de preferencia/ })).toBeVisible();
    expect(screen.queryByText(/Autorizo.*imagen/)).not.toBeInTheDocument();
    expect(screen.queryByText(/reingresante/)).not.toBeInTheDocument();
  });

  it("shows one unanswered authorization for photographs, videos and voice in the versioned form", async () => {
    const user = userEvent.setup();
    renderWizard({
      initialApplication: {
        ...CONFIGURED_APPLICATION,
        formDefinition: configuredForm(FORM_QUESTIONS, ["PREFERENCES", "MEDIA_CONSENT_V1"]),
      },
    });

    await user.click(screen.getByRole("tab", { name: /PREFERENCES/ }));
    expect(screen.queryByRole("switch", { name: /autorización para uso de imagen/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /MEDIA_CONSENT_V1/ }));
    const consent = screen.getByRole("combobox", { name: "Autorización de imagen y voz" });
    expect(consent).toHaveTextContent("Elegí Sí o No");
    expect(screen.getByText(/fotografías, videos y grabaciones de voz/)).toBeVisible();
    await user.click(consent);
    await user.click(await screen.findByRole("option", { name: "No autorizo" }));
    expect(consent).toHaveTextContent("No autorizo");
  });

  it("keeps local answers visible and stops autosave after a 409 conflict", async () => {
    jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
    updateAction.mockResolvedValue({ error: "Revisión desactualizada", status: 409 });
    renderWizard({ initialApplication: CONFIGURED_APPLICATION });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.click(screen.getByRole("tab", { name: /Preguntas de la institución/ }));
    const answer = await screen.findByLabelText(/Instrumento disponible/);
    fireEvent.change(answer, { target: { value: "Mi respuesta local" } });
    await act(async () => {
      jest.advanceTimersByTime(800);
    });
    expect(await screen.findByText("La inscripción cambió en otra sesión")).toBeVisible();
    expect(answer).toHaveValue("Mi respuesta local");
    expect(screen.getByRole("button", { name: "Recargar inscripción" })).toBeVisible();
    fireEvent.change(answer, { target: { value: "Sigue en pantalla" } });
    await act(async () => {
      jest.advanceTimersByTime(800);
    });
    expect(updateAction).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Enviar inscripción" })).toBeDisabled();
  });

  it("fails closed without a version definition instead of falling back to BASE", () => {
    renderWizard({ initialApplication: { ...CONFIGURED_APPLICATION, formDefinition: null } });
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el formulario");
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(updateAction).not.toHaveBeenCalled();
  });
});
