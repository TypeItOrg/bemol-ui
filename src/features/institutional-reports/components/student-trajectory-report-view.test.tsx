import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { StudentTrajectoryReportView } from "@features/institutional-reports/components/student-trajectory-report-view";
import type { StudentAcademicTrajectory } from "@features/institutional-reports/types/student-academic-trajectory.types";

const TRAJECTORY: StudentAcademicTrajectory = {
  studentId: "11111111-1111-4111-8111-111111111111",
  studentName: "Ana Gómez",
  documentNumber: "33111222",
  fileNumber: "LEG-2024",
  totalCount: 3,
  passedCount: 1,
  promotedCount: 1,
  regularizedCount: 1,
  items: [
    {
      studyPlanId: "22222222-2222-4222-8222-222222222221",
      studyPlanName: "Plan Profesorado",
      studyPlanVersion: 1,
      trainingPathId: "33333333-3333-4333-8333-333333333331",
      trainingPathName: "Profesorado",
      studyPlanSpaceId: "44444444-4444-4444-8444-444444444441",
      academicSpaceName: "Audioperceptiva I",
      academicLevelName: "Nivel 1",
      instrumentName: null,
      academicStatus: "PASSED",
      academicYear: 2025,
      resolvedAt: "2025-12-01T00:00:00Z",
    },
    {
      studyPlanId: "22222222-2222-4222-8222-222222222221",
      studyPlanName: "Plan Profesorado",
      studyPlanVersion: 1,
      trainingPathId: "33333333-3333-4333-8333-333333333331",
      trainingPathName: "Profesorado",
      studyPlanSpaceId: "44444444-4444-4444-8444-444444444442",
      academicSpaceName: "Instrumento I",
      academicLevelName: "Nivel 1",
      instrumentName: "Piano",
      academicStatus: "REGULARIZED",
      academicYear: 2024,
      resolvedAt: "2024-12-01T00:00:00Z",
    },
    {
      studyPlanId: "22222222-2222-4222-8222-222222222222",
      studyPlanName: "Plan CAV",
      studyPlanVersion: 1,
      trainingPathId: "33333333-3333-4333-8333-333333333332",
      trainingPathName: "CAV",
      studyPlanSpaceId: "44444444-4444-4444-8444-444444444443",
      academicSpaceName: "Lenguaje Musical",
      academicLevelName: "Nivel 1",
      instrumentName: null,
      academicStatus: "PROMOTED",
      academicYear: 2025,
      resolvedAt: "2025-11-20T00:00:00Z",
    },
  ],
};

describe("StudentTrajectoryReportView", () => {
  it("displays achievements across Profesorado and CAV and filters by training path", async () => {
    const user = userEvent.setup();

    render(<StudentTrajectoryReportView trajectory={TRAJECTORY} />);

    expect(screen.getByText("Ana Gómez")).toBeInTheDocument();
    expect(screen.getByText("Audioperceptiva I")).toBeInTheDocument();
    expect(screen.getByText("Instrumento I")).toBeInTheDocument();
    expect(screen.getByText("Piano")).toBeInTheDocument();
    expect(screen.getByText("Lenguaje Musical")).toBeInTheDocument();
    expect(screen.getByText("Aprobado")).toBeInTheDocument();
    expect(screen.getByText("Promocionado")).toBeInTheDocument();
    expect(screen.getByText("Regularizado")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "CAV" }));
    expect(screen.getByText("Lenguaje Musical")).toBeInTheDocument();
    expect(screen.queryByText("Audioperceptiva I")).not.toBeInTheDocument();
  });

  it("displays an empty state when the student has no valid academic achievements", () => {
    render(
      <StudentTrajectoryReportView
        trajectory={{
          ...TRAJECTORY,
          totalCount: 0,
          passedCount: 0,
          promotedCount: 0,
          regularizedCount: 0,
          items: [],
        }}
      />,
    );

    expect(screen.getByText("Sin resultados académicos registrados")).toBeInTheDocument();
  });
});
