import { render, screen, within } from "@testing-library/react";

import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";

jest.mock("@features/institutional-reports/components/report-academic-year-filter", () => ({ ReportAcademicYearFilter: () => null }));
jest.mock("@features/institutional-reports/components/academic-cycle-charts", () => ({
  AcademicCycleHistoryChart: ({ history }: { history: AcademicCycleActivity[] }) => <p>Años: {history.map(({ year }) => year).join(", ")}</p>,
  AcademicEnrollmentStatusChart: () => <p>Situación</p>,
}));

const academicYear = { id: "44444444-4444-4444-8444-444444444444", year: 2026 };
const empty: AcademicCycleActivity = { year: 2026, students: 0, courses: 0, active: 0, completed: 0, withdrawn: 0, approvals: 0 };

function renderDashboard(cycle: AcademicCycleActivity, history: AcademicCycleActivity[], names: string[]): void {
  render(
    <InstitutionalAcademicDashboard
      institutionId="33333333-3333-4333-8333-333333333333"
      academicYear={academicYear}
      dashboard={{ cycle, history, teachers: names.map((name, index) => ({ id: name, name, count: 10 - index })), approvedSpaces: [] }}
      instruments={[]}
    />,
  );
}

describe("InstitutionalAcademicDashboard", () => {
  it("previews five teachers and links to the whole report", () => {
    renderDashboard({ ...empty, students: 1234, active: 1234 }, [{ ...empty, year: 2025, students: 3 }], ["A", "B", "C", "D", "E", "F"]);

    const report = screen.getByRole("link", { name: "Por docente" });
    expect(within(report).getAllByRole("listitem")).toHaveLength(5);
    expect(report).toHaveAttribute("href", `/reports?academicYearId=${academicYear.id}&report=teachers`);
    expect(screen.getByRole("link", { name: "Trayectoria por estudiante" })).toHaveAttribute(
      "href",
      `/reports?academicYearId=${academicYear.id}&report=trajectory`,
    );
    expect(screen.getByText("1.234")).toBeInTheDocument();
    expect(screen.getByText("Años: 2025, 2026")).toBeInTheDocument();
    expect(screen.getByText("Situación")).toBeInTheDocument();
  });

  it("explains an empty cycle instead of drawing empty charts", () => {
    renderDashboard(empty, [], []);

    expect(screen.getByText("Sin matrícula registrada")).toBeInTheDocument();
    expect(screen.getByText("Sin cursadas")).toBeInTheDocument();
    expect(screen.getByText("Sin estudiantes por docente")).toBeInTheDocument();
  });
});
