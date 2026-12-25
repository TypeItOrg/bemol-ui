import { useRouter } from "next/navigation";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  createManualCourseEnrollmentAction,
  createManualEnrollmentWithOverrideAction,
} from "@features/course-enrollments/actions/course-enrollment.actions";
import { CourseManualEnrollmentForm } from "@features/course-enrollments/components/course-manual-enrollment-form";
import { fetchManualEligibility } from "@features/enrollment-applications/services/prerequisite-override-client.service";

jest.mock("next/navigation", () => ({ useRouter: jest.fn() }));
jest.mock("@features/course-enrollments/actions/course-enrollment.actions", () => ({
  createManualCourseEnrollmentAction: jest.fn(),
  createManualEnrollmentWithOverrideAction: jest.fn(),
}));
jest.mock("@features/enrollment-applications/services/prerequisite-override-client.service", () => ({ fetchManualEligibility: jest.fn() }));
jest.mock("@features/course-enrollments/hooks/use-course-enrollment-options", () => ({
  useCourseEnrollmentOptions: () => ({ options: { courseId: "course" }, loading: false }),
}));
jest.mock("@features/course-enrollments/utils/course-enrollment-assignment-validation.util", () => ({
  validateEnrollmentAssignment: () => ({ ok: true }),
}));
jest.mock("@features/course-enrollments/components/course-enrollment-assignment-fields", () => ({
  CourseEnrollmentAssignmentFields: () => <input type="hidden" name="courseClassId" value="group" />,
}));
jest.mock("@features/course-enrollments/components/course-manual-enrollment-student-fields", () => ({
  CourseManualEnrollmentStudentFields: ({
    setStudentId,
    handleCourseChange,
  }: {
    setStudentId: (value: string) => void;
    handleCourseChange: (value: string) => void;
  }) => (
    <>
      <button
        type="button"
        onClick={() => {
          setStudentId("student");
          handleCourseChange("course");
        }}
      >
        Elegir estudiante y curso
      </button>
      <input type="hidden" name="studentId" value="student" />
      <input type="hidden" name="courseId" value="course" />
    </>
  ),
}));

const returnTo = "/course-enrollments?page=2";

function setup(canOverridePrerequisites: boolean) {
  const push = jest.fn();
  jest.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <CourseManualEnrollmentForm
        institutionId="institution"
        userId="user"
        personId="person"
        returnTo={returnTo}
        canOverridePrerequisites={canOverridePrerequisites}
      />
    </QueryClientProvider>,
  );

  return { user: userEvent.setup(), push };
}

beforeEach(() => {
  jest.resetAllMocks();
});

it("asks for confirmation after validating the assignments and submits the captured enrollment with the authorization", async () => {
  jest.mocked(fetchManualEligibility).mockResolvedValue({
    eligible: false,
    requirements: [
      {
        prerequisiteId: "pending",
        studyPlanSpaceId: "theory",
        academicSpaceName: "Teoría",
        requiredCondition: "PASSED",
        evidence: [],
        satisfied: false,
      },
    ],
  });
  jest.mocked(createManualEnrollmentWithOverrideAction).mockResolvedValue({});
  const { user, push } = setup(true);

  await user.click(screen.getByRole("button", { name: "Elegir estudiante y curso" }));
  const review = await screen.findByRole("button", { name: "Autorizar excepción" });
  await user.click(review);
  await user.click(await screen.findByRole("button", { name: "Cancelar" }));
  expect(createManualEnrollmentWithOverrideAction).not.toHaveBeenCalled();

  await user.click(review);
  await user.type(await screen.findByRole("textbox", { name: "Motivo de la excepción" }), "Antecedentes verificados");
  await user.click(screen.getByRole("button", { name: "Autorizar e inscribir" }));

  expect(createManualCourseEnrollmentAction).not.toHaveBeenCalled();
  expect(createManualEnrollmentWithOverrideAction).toHaveBeenCalledWith(
    expect.any(FormData),
    expect.any(String),
    ["pending"],
    "Antecedentes verificados",
  );
  const [form] = jest.mocked(createManualEnrollmentWithOverrideAction).mock.calls[0];
  expect(form.get("courseClassId")).toBe("group");
  expect(push).toHaveBeenCalledWith(returnTo);
});

it("keeps the standard enrollment path for users without the override permission", async () => {
  jest.mocked(createManualCourseEnrollmentAction).mockResolvedValue({});
  const { user } = setup(false);

  await user.click(screen.getByRole("button", { name: "Elegir estudiante y curso" }));
  await user.click(screen.getByRole("button", { name: "Registrar cursada" }));

  expect(fetchManualEligibility).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Autorizar excepción" })).not.toBeInTheDocument();
  expect(createManualCourseEnrollmentAction).toHaveBeenCalled();
});
