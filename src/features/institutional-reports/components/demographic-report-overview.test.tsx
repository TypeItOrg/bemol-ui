import { render, screen } from "@testing-library/react";

import { DemographicReportOverview } from "@features/institutional-reports/components/demographic-report-overview";
import type { StudentDemographicReport } from "@features/institutional-reports/types/student-demographic-report.types";

const populatedReport: StudentDemographicReport = {
  academicYear: 2026,
  referenceDate: "2026-06-30",
  totalUniqueStudents: 3,
  highlights: {
    maleCount: 1,
    argentinianCount: 2,
    secondaryCompletedCount: 1,
  },
  byLevel: [{ key: "Nivel 1", label: "Nivel 1", count: 3 }],
  bySex: [
    { key: "FEMALE", label: "Femenino", count: 1 },
    { key: "MALE", label: "Masculino", count: 1 },
    { key: "NOT_INFORMED", label: "No informado", count: 1 },
  ],
  byNationality: [
    { key: "Argentina", label: "Argentina", count: 2 },
    { key: "Uruguay", label: "Uruguay", count: 1 },
  ],
  bySecondaryEducation: [
    { key: "Secundario completo", label: "Secundario completo", count: 1 },
    { key: "Secundario en curso", label: "Secundario en curso", count: 1 },
    { key: "NOT_INFORMED", label: "No informado", count: 1 },
  ],
  byAgeRange: [
    { key: "AGE_15_17", label: "15 a 17 años", count: 1 },
    { key: "AGE_18_24", label: "18 a 24 años", count: 1 },
    { key: "NOT_INFORMED", label: "No informado", count: 1 },
  ],
  availableLevels: [{ id: "77777777-7777-4777-8777-777777777771", name: "Nivel 1", displayOrder: 1 }],
};

describe("DemographicReportOverview", () => {
  it("renders unique student highlights and all five demographic breakdowns including No informado", () => {
    render(<DemographicReportOverview report={populatedReport} />);

    expect(screen.getByText("Estudiantes únicos")).toBeInTheDocument();
    expect(screen.getByText("Varones")).toBeInTheDocument();
    expect(screen.getByText("Argentinos")).toBeInTheDocument();
    expect(screen.getByText("Secundario completo", { selector: "p" })).toBeInTheDocument();

    expect(screen.getByText("Por nivel")).toBeInTheDocument();
    expect(screen.getByText("Por sexo")).toBeInTheDocument();
    expect(screen.getByText("Por nacionalidad")).toBeInTheDocument();
    expect(screen.getByText("Por educación secundaria")).toBeInTheDocument();
    expect(screen.getByText("Por rango de edad")).toBeInTheDocument();

    expect(screen.getByText("15 a 17 años")).toBeInTheDocument();
    expect(screen.getByText("18 a 24 años")).toBeInTheDocument();
    expect(screen.getAllByText("No informado")).toHaveLength(3);
  });

  it("renders an explicit empty state without keeping stale data from a prior query", () => {
    const { rerender } = render(<DemographicReportOverview report={populatedReport} />);

    expect(screen.getByText("Uruguay")).toBeInTheDocument();

    rerender(
      <DemographicReportOverview
        report={{
          academicYear: 2026,
          referenceDate: "2026-06-30",
          totalUniqueStudents: 0,
          highlights: { maleCount: 0, argentinianCount: 0, secondaryCompletedCount: 0 },
          byLevel: [],
          bySex: [],
          byNationality: [],
          bySecondaryEducation: [],
          byAgeRange: [],
          availableLevels: [],
        }}
      />,
    );

    expect(screen.queryByText("Uruguay")).not.toBeInTheDocument();
    expect(screen.getByText("Sin estudiantes para los filtros seleccionados")).toBeInTheDocument();
  });
});
