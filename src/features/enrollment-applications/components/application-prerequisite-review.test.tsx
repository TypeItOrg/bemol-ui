import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { authorizePrerequisiteOverrideAction } from "@features/enrollment-applications/actions/authorize-prerequisite-override.action";
import { ApplicationPrerequisiteReview } from "@features/enrollment-applications/components/application-prerequisite-review";
import { fetchApplicationPrerequisites } from "@features/enrollment-applications/services/prerequisite-override-client.service";
import type { AcademicRequirement } from "@features/enrollment-applications/types/academic-requirement.types";
import type { PrerequisiteOverride } from "@features/enrollment-applications/types/prerequisite-override.types";

jest.mock("@features/enrollment-applications/actions/authorize-prerequisite-override.action", () => ({
  authorizePrerequisiteOverrideAction: jest.fn(),
}));
jest.mock("@features/enrollment-applications/services/prerequisite-override-client.service", () => ({ fetchApplicationPrerequisites: jest.fn() }));

const first: AcademicRequirement = {
  prerequisiteId: "first",
  studyPlanSpaceId: "reading-space",
  academicSpaceName: "Lectura musical",
  requiredCondition: "REGULAR",
  evidence: [],
  satisfied: false,
};
const next: AcademicRequirement = { ...first, prerequisiteId: "second", studyPlanSpaceId: "harmony-space", academicSpaceName: "Armonía" };
const recorded: PrerequisiteOverride = {
  id: "decision",
  authorityPersonId: "authority",
  authorityName: "Ana Pérez",
  authorizedAt: "2026-12-23T18:00:00Z",
  requirements: [first],
  reason: "Trayectoria previa acreditada",
};

function setup(allowAuthorization = true) {
  const close = jest.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={client}>
      <ApplicationPrerequisiteReview
        institutionId="institution"
        applicationId="application"
        courseId="course"
        courseName="Piano II"
        allowAuthorization={allowAuthorization}
        onClose={close}
      />
    </QueryClientProvider>,
  );

  return { close, user: userEvent.setup() };
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(fetchApplicationPrerequisites).mockResolvedValue({
    selectionId: "selection",
    eligibility: { eligible: false, requirements: [first] },
    decisions: [],
  });
});

it("requires a reason and shows the recorded decision after authorizing the exact missing requirement", async () => {
  const { user } = setup();
  const submit = await screen.findByRole("button", { name: "Autorizar excepción" });

  await user.click(submit);
  expect(await screen.findByText("Ingresá un motivo de hasta 1000 caracteres.")).toBeInTheDocument();
  expect(authorizePrerequisiteOverrideAction).not.toHaveBeenCalled();

  jest.mocked(authorizePrerequisiteOverrideAction).mockResolvedValue({});
  jest.mocked(fetchApplicationPrerequisites).mockResolvedValue({
    selectionId: "selection",
    eligibility: { eligible: false, requirements: [first] },
    decisions: [recorded],
  });
  await user.type(screen.getByRole("textbox", { name: "Motivo de la excepción" }), recorded.reason);
  await user.click(submit);

  expect(await screen.findByText("Ana Pérez")).toBeInTheDocument();
  expect(screen.getByText("15:00", { exact: false })).toBeInTheDocument();
  expect(authorizePrerequisiteOverrideAction).toHaveBeenCalledWith("application", "course", expect.any(String), ["first"], recorded.reason);
  expect(screen.queryByRole("button", { name: "Autorizar excepción" })).not.toBeInTheDocument();
});

it("keeps a rejected decision open, refreshes changed requirements and reuses the same attempt until the selection changes", async () => {
  const { user } = setup();
  const submit = await screen.findByRole("button", { name: "Autorizar excepción" });
  const reason = screen.getByRole("textbox", { name: "Motivo de la excepción" });
  jest.mocked(authorizePrerequisiteOverrideAction).mockResolvedValue({ error: "La decisión no pudo confirmarse." });

  await user.type(reason, recorded.reason);
  await user.click(submit);
  expect(await screen.findByText("La decisión no pudo confirmarse.")).toBeInTheDocument();
  await user.click(await screen.findByRole("button", { name: "Autorizar excepción" }));
  await waitFor(() => expect(authorizePrerequisiteOverrideAction).toHaveBeenCalledTimes(2));

  expect(jest.mocked(authorizePrerequisiteOverrideAction).mock.calls[0][2]).toBe(jest.mocked(authorizePrerequisiteOverrideAction).mock.calls[1][2]);
  jest.mocked(fetchApplicationPrerequisites).mockResolvedValue({
    selectionId: "selection",
    eligibility: { eligible: false, requirements: [first, next] },
    decisions: [recorded],
  });
  await user.click(await screen.findByRole("button", { name: "Autorizar excepción" }));
  expect(await screen.findByText(/Armonía/)).toBeInTheDocument();
  await user.click(await screen.findByRole("button", { name: "Autorizar excepción" }));
  await waitFor(() =>
    expect(authorizePrerequisiteOverrideAction).toHaveBeenLastCalledWith("application", "course", expect.any(String), ["second"], recorded.reason),
  );
  expect(jest.mocked(authorizePrerequisiteOverrideAction).mock.calls[3][2]).not.toBe(
    jest.mocked(authorizePrerequisiteOverrideAction).mock.calls[0][2],
  );
});

it("cancels without saving and hides authorization when it is unavailable", async () => {
  const { user, close } = setup(false);

  expect(await screen.findByText(/Lectura musical/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Autorizar excepción" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cerrar" }));

  expect(close).toHaveBeenCalled();
  expect(authorizePrerequisiteOverrideAction).not.toHaveBeenCalled();
});
