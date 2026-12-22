import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { InstrumentReportOverview } from "@features/institutional-reports/components/instrument-report-overview";

jest.mock("@features/institutional-reports/components/report-academic-year-filter", () => ({ ReportAcademicYearFilter: () => null }));

const instruments = [
  { instrumentId: "11111111-1111-4111-8111-111111111111", instrumentName: "Piano", enrolledStudents: 1, totalStudents: 9 },
  { instrumentId: "22222222-2222-4222-8222-222222222222", instrumentName: "Violín", enrolledStudents: 4, totalStudents: 4 },
];

function renderOverview(): void {
  render(
    <InstrumentReportOverview
      institutionId="33333333-3333-4333-8333-333333333333"
      academicYear={{ id: "44444444-4444-4444-8444-444444444444", year: 2026 }}
      instruments={instruments}
      initialMetric="active"
      initialSearch=""
    />,
  );
}

const names = () => within(screen.getByRole("region", { name: "Comparación por instrumento" })).getAllByRole("link");

describe("InstrumentReportOverview", () => {
  it("ranks the instruments by the chosen count", async () => {
    const user = userEvent.setup();
    renderOverview();

    expect(names().map((link) => link.getAttribute("aria-label"))).toEqual([
      "Violín: 4 estudiantes en curso. Ver detalle",
      "Piano: 1 estudiante en curso. Ver detalle",
    ]);

    await user.click(screen.getByRole("radio", { name: "Total del ciclo" }));

    expect(names().map((link) => link.getAttribute("aria-label"))).toEqual([
      "Piano: 9 estudiantes en el ciclo. Ver detalle",
      "Violín: 4 estudiantes en el ciclo. Ver detalle",
    ]);
  });

  it("searches without accents and keeps the search in the detail link", async () => {
    const user = userEvent.setup();
    renderOverview();

    await user.type(screen.getByRole("searchbox", { name: "Buscar instrumento" }), "violin");

    expect(names()).toHaveLength(1);
    expect(names()[0]).toHaveAttribute(
      "href",
      "/reports?academicYearId=44444444-4444-4444-8444-444444444444&report=instruments&metric=active&search=violin&instrumentId=22222222-2222-4222-8222-222222222222",
    );
  });
});
