import { render, screen } from "@testing-library/react";

import { CourseEnrollmentPrerequisiteExceptions } from "@features/course-enrollments/components/course-enrollment-prerequisite-exceptions";

describe("CourseEnrollmentPrerequisiteExceptions", () => {
  it("renders nothing when there are no prerequisite exceptions", () => {
    const { container } = render(<CourseEnrollmentPrerequisiteExceptions exceptions={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("displays authority, reason, date and excepted prerequisites", () => {
    render(
      <CourseEnrollmentPrerequisiteExceptions
        exceptions={[
          {
            id: "00000000-0000-4000-8000-000000000010",
            prerequisiteId: "00000000-0000-4000-8000-000000000011",
            requiredStudyPlanSpaceId: "00000000-0000-4000-8000-000000000012",
            requiredAcademicSpaceName: "Audioperceptiva I",
            requiredCondition: "PASSED",
            reason: "Autorización de dirección por examen pendiente",
            authorityName: "Laura Directora",
            authorizedAt: "2026-12-22T18:00:00Z",
          },
        ]}
      />,
    );

    expect(screen.getByText("Excepción de correlatividades")).toBeInTheDocument();
    expect(screen.getByText("Laura Directora")).toBeInTheDocument();
    expect(screen.getByText("Autorización de dirección por examen pendiente")).toBeInTheDocument();
    expect(screen.getByText("Audioperceptiva I")).toBeInTheDocument();
    expect(screen.getByText("Aprobada")).toBeInTheDocument();
  });
});
