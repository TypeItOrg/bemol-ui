import { render, screen, within } from "@testing-library/react";

import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";

jest.mock("@features/institutional-reports/components/report-filters", () => ({ ReportFilters: () => null }));
jest.mock("@features/institutional-reports/components/academic-cycle-charts", () => ({
  AcademicCycleHistoryChart: ({ history }: { history: AcademicCycleActivity[] }) => <p>Años: {history.map(({ year }) => year).join(", ")}</p>,
  AcademicEnrollmentStatusChart: () => <p>Situación</p>,
}));

const academicYear = { id: "44444444-4444-4444-8444-444444444444", year: 2026 };
const empty: AcademicCycleActivity = { year: 2026, students: 0, courses: 0, active: 0, completed: 0, withdrawn: 0, approvals: 0 };

function renderDashboard(
  cycle: AcademicCycleActivity,
  history: AcademicCycleActivity[],
  names: string[],
  instruments: InstrumentEnrollmentCount[] = [],
): void {
  render(
    <InstitutionalAcademicDashboard
      institutionId="33333333-3333-4333-8333-333333333333"
      academicYear={academicYear}
      dashboard={{
        cycle,
        history,
        teachers: names.map((name, index) => ({ id: name, firstName: name, lastName: "Gómez", count: 10 - index })),
        approvedSpaces: [],
      }}
      instruments={instruments}
    />,
  );
}

describe("InstitutionalAcademicDashboard", () => {
  it("previews five teachers and links to the whole report", () => {
    renderDashboard({ ...empty, students: 1234, active: 1234 }, [{ ...empty, year: 2025, students: 3 }], ["A", "B", "C", "D", "E", "F"]);

    expect(within(screen.getByRole("list", { name: "Docentes" })).getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("AG")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todos: Docentes" })).toHaveAttribute(
      "href",
      `/reports?academicYearId=${academicYear.id}&report=teachers`,
    );
    expect(screen.getByText("1.234")).toBeInTheDocument();
    expect(screen.getByText("Años: 2025, 2026")).toBeInTheDocument();
    expect(screen.getByText("Situación")).toBeInTheDocument();
  });

  it("orders the instruments by students and shows the icon of each one", () => {
    const count = { enrolledStudents: 0, totalStudents: 1 };
    renderDashboard(
      empty,
      [],
      [],
      [
        { instrumentId: "1", instrumentName: "Piano", instrumentIcon: "PIANO", ...count },
        { instrumentId: "2", instrumentName: "Guitarra criolla", instrumentIcon: "GUITAR", ...count, totalStudents: 4 },
      ],
    );

    const items = within(screen.getByRole("list", { name: "Instrumentos" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["Guitarra criolla4", "Piano1"]);
    expect(within(items[0]).getByTitle("Guitarra")).toBeInTheDocument();
  });

  it("explains an empty cycle instead of drawing empty charts", () => {
    renderDashboard(empty, [], []);

    expect(screen.getByText("Sin matrícula registrada")).toBeInTheDocument();
    expect(screen.getByText("Sin cursadas")).toBeInTheDocument();
    expect(screen.getByText("No hay docentes con estudiantes en este ciclo.")).toBeInTheDocument();
  });
});
