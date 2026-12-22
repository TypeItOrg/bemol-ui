import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CourseEnrollmentPrerequisiteExceptionFields } from "@features/course-enrollments/components/course-enrollment-prerequisite-exception-fields";
import type { AcademicEligibility } from "@features/enrollment-applications/types/academic-eligibility.types";

const UNMET_ELIGIBILITY: AcademicEligibility = {
  eligible: false,
  requirements: [
    {
      prerequisiteId: "00000000-0000-4000-8000-000000000001",
      studyPlanSpaceId: "00000000-0000-4000-8000-000000000002",
      academicSpaceName: "Audioperceptiva I",
      requiredCondition: "PASSED",
      evidence: [],
      satisfied: false,
    },
    {
      prerequisiteId: "00000000-0000-4000-8000-000000000003",
      studyPlanSpaceId: "00000000-0000-4000-8000-000000000004",
      academicSpaceName: "Instrumento I",
      requiredCondition: "REGULAR",
      evidence: [],
      satisfied: false,
    },
  ],
};

describe("CourseEnrollmentPrerequisiteExceptionFields", () => {
  it("lists unmet prerequisites and blocks authorization when the user lacks permission", () => {
    render(
      <CourseEnrollmentPrerequisiteExceptionFields
        eligibility={UNMET_ELIGIBILITY}
        loading={false}
        error={undefined}
        canAuthorizeException={false}
        authorizeException={false}
        onAuthorizeExceptionChange={jest.fn()}
        reason=""
        onReasonChange={jest.fn()}
        disabled={false}
      />,
    );

    expect(screen.getByText("Correlatividades incumplidas")).toBeInTheDocument();
    expect(screen.getByText("Audioperceptiva I")).toBeInTheDocument();
    expect(screen.getByText("Instrumento I")).toBeInTheDocument();
    expect(screen.getByText("Inscripción bloqueada")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("enables exception checkbox and required reason textarea for authorized users", async () => {
    const user = userEvent.setup();
    const onAuthorizeChange = jest.fn();
    const onReasonChange = jest.fn();

    const { rerender } = render(
      <CourseEnrollmentPrerequisiteExceptionFields
        eligibility={UNMET_ELIGIBILITY}
        loading={false}
        error={undefined}
        canAuthorizeException
        authorizeException={false}
        onAuthorizeExceptionChange={onAuthorizeChange}
        reason=""
        onReasonChange={onReasonChange}
        disabled={false}
      />,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: /Autorizar inscripción excepcional por incumplimiento de correlatividades/i,
    });
    await user.click(checkbox);
    expect(onAuthorizeChange).toHaveBeenCalledWith(true);

    rerender(
      <CourseEnrollmentPrerequisiteExceptionFields
        eligibility={UNMET_ELIGIBILITY}
        loading={false}
        error={undefined}
        canAuthorizeException
        authorizeException
        onAuthorizeExceptionChange={onAuthorizeChange}
        reason="Resolución académica"
        onReasonChange={onReasonChange}
        disabled={false}
      />,
    );

    const textarea = screen.getByLabelText(/Motivo de la autorización excepcional/i);
    expect(textarea).toHaveAttribute("name", "prerequisiteExceptionReason");
    expect(textarea).toBeRequired();
    expect(textarea).toHaveValue("Resolución académica");
  });

  it("renders nothing when all prerequisites are satisfied", () => {
    const { container } = render(
      <CourseEnrollmentPrerequisiteExceptionFields
        eligibility={{ eligible: true, requirements: [] }}
        loading={false}
        error={undefined}
        canAuthorizeException
        authorizeException={false}
        onAuthorizeExceptionChange={jest.fn()}
        reason=""
        onReasonChange={jest.fn()}
        disabled={false}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
