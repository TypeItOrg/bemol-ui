import { render, screen, within } from "@testing-library/react";

import { InstitutionalAcademicDashboard } from "@features/institutional-reports/components/institutional-academic-dashboard";
import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";

jest.mock("@features/institutional-reports/components/report-filters", () => ({ ReportFilters: () => null }));
jest.mock("@features/institutional-reports/components/academic-cycle-charts", () => ({
  AcademicCycleHistoryChart: ({ history }: { history: AcademicCycleActivity[] }) => <p>Años: {history.map(({ year }) => year).join(", ")}</p>,
  AcademicEnrollmentStatusChart: () => <p>Situación</p>,
}));

const academicYear = { id: "44444444-4444-4444-8444-444444444444", year: 2026 };
const empty: AcademicCycleActivity = { year: 2026, students: 0, courses: 0, active: 0, completed: 0, withdrawn: 0 };

function renderDashboard(
  cycle: AcademicCycleActivity | null,
  history: AcademicCycleActivity[],
  names: string[],
  instruments: InstrumentEnrollmentCount[] = [],
  report: Partial<InstitutionalAcademicReport> = {},
): void {
  render(
    <InstitutionalAcademicDashboard
      institutionId="33333333-3333-4333-8333-333333333333"
      academicYear={academicYear}
      dashboard={{
        sections: ["OVERVIEW", "INSTRUMENTS", "TEACHERS", "APPROVALS"],
        instruments,
        cycle,
        history,
        teachers: names.map((name, index) => ({ id: name, firstName: name, lastName: "Gómez", count: 10 - index })),
        approvedSpaces: [],
        ...report,
      }}
      operation="REPORT_OVERVIEW_READ"
    />,
  );
}

describe("InstitutionalAcademicDashboard", () => {
  it("previews five teachers and links to the whole report", () => {
    renderDashboard({ ...empty, students: 1234, active: 1234 }, [{ ...empty, year: 2025, students: 3 }], ["A", "B", "C", "D", "E", "F"]);

    expect(within(screen.getByRole("list", { name: "Docentes" })).getAllByRole("listitem")).toHaveLength(5);
    expect(within(screen.getByRole("region", { name: "Indicadores del ciclo" })).getByText("6")).toBeInTheDocument();
    expect(screen.getByText("AG")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todos: Docentes" })).toHaveAttribute(
      "href",
      `/reports?academicYearId=${academicYear.id}&report=teachers`,
    );
    expect(screen.getByText("1.234")).toBeInTheDocument();
    expect(screen.getByText("Años: 2025, 2026")).toBeInTheDocument();
    expect(screen.getByText("Situación")).toBeInTheDocument();
  });

  it("preserves the report ranking and shows instrument icons", () => {
    const count = { enrolledStudents: 0, totalStudents: 1, hasOffer: true };
    renderDashboard(
      empty,
      [],
      [],
      [
        { instrumentId: "2", instrumentName: "Guitarra criolla", instrumentIcon: "GUITAR", ...count, totalStudents: 4 },
        { instrumentId: "1", instrumentName: "Piano", instrumentIcon: "PIANO", ...count },
      ],
    );

    const items = within(screen.getByRole("list", { name: "Instrumentos" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["Guitarra criolla4", "Piano1"]);
    expect(within(items[0]).getByTitle("Guitarra")).toBeInTheDocument();
  });

  it("tells apart the same space in two plans and leaves teachers without students out of the indicator", () => {
    const space = { name: "Conjunto", studyPlanName: "Plan 2025", studyPlanVersion: 1, academicLevelName: null, regularizedCount: 0 };
    renderDashboard(empty, [], [], [], {
      teachers: [
        { id: "1", firstName: "Ana", lastName: "Gómez", count: 3 },
        { id: "2", firstName: "Bruno", lastName: "Paz", count: 0 },
      ],
      approvedSpaces: [
        { ...space, id: "1", trainingPathName: "Profesorado", count: 2 },
        { ...space, id: "2", trainingPathName: "Tecnicatura", count: 1 },
      ],
    });

    const spaces = within(screen.getByRole("list", { name: "Resultados por espacio curricular" })).getAllByRole("listitem");
    expect(spaces.map((item) => item.textContent)).toEqual(["ConjuntoProfesorado · Plan 20252", "ConjuntoTecnicatura · Plan 20251"]);
    expect(within(screen.getByRole("list", { name: "Docentes" })).getAllByRole("listitem")).toHaveLength(2);
    expect(within(screen.getByRole("region", { name: "Indicadores del ciclo" })).getByText("1")).toBeInTheDocument();
  });

  it("shows instruments and teachers without the overview or approvals", () => {
    renderDashboard(
      null,
      [],
      ["Ana"],
      [{ instrumentId: "1", instrumentName: "Violín", instrumentIcon: "PIANO", enrolledStudents: 1, totalStudents: 1, hasOffer: true }],
      {
        sections: ["INSTRUMENTS", "TEACHERS"],
        history: null,
        approvedSpaces: null,
      },
    );

    expect(screen.getByRole("link", { name: "Ver todos: Docentes" })).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Instrumentos" })).getByText("Violín")).toBeInTheDocument();
    expect(screen.getByText("Docentes con estudiantes")).toBeInTheDocument();
    expect(screen.queryByText("Estudiantes inscriptos")).not.toBeInTheDocument();
    expect(screen.queryByText("Matrícula por ciclo lectivo")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Ver todos: Resultados por espacio curricular" })).not.toBeInTheDocument();
  });

  it("keeps the report link when its authorized cycles differ from the selected cycle", () => {
    renderDashboard(null, [], [], [], { sections: ["TEACHERS", "INSTRUMENTS"], teachers: null, instruments: [] });

    expect(screen.getByText("Este ciclo no está disponible en el reporte de docentes.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todos: Docentes" })).toHaveAttribute("href", "/reports?report=teachers");
  });

  it("links to all years of student history independently of the selected cycle", () => {
    render(
      <InstitutionalAcademicDashboard
        institutionId="institution"
        academicYear={academicYear}
        dashboard={{ sections: [], cycle: null, history: null, teachers: null, approvedSpaces: null, instruments: null }}
        operation="REPORT_DEMOGRAPHICS_READ"
        showStudentHistory
      />,
    );

    expect(screen.getByRole("link", { name: "Ver todos: Trayectoria académica" })).toHaveAttribute("href", "/reports?report=student-history");
  });

  it("explains an empty cycle instead of drawing empty charts", () => {
    renderDashboard(empty, [], []);

    expect(screen.getByText("Sin matrícula registrada")).toBeInTheDocument();
    expect(screen.getByText("Sin cursadas")).toBeInTheDocument();
    expect(screen.getByText("No hay docentes asignados en este ciclo.")).toBeInTheDocument();
  });
});
