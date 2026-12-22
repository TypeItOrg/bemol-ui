import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { InstrumentAvailabilityOverview } from "@features/institutional-reports/components/instrument-availability-overview";
import type { InstrumentAvailabilityReport } from "@features/institutional-reports/types/instrument-availability-report.types";

const filters = {
  academicYearId: "44444444-4444-4444-8444-444444444444",
  trainingPathId: "55555555-5555-4555-8555-555555555555",
};

const report: InstrumentAvailabilityReport = {
  academicYear: 2026,
  instrumentCount: 3,
  totalUniqueStudents: 3,
  instruments: [
    {
      instrumentId: "11111111-1111-4111-8111-111111111111",
      instrumentName: "Piano",
      classCount: 2,
      courseCount: 2,
      uniqueStudentCount: 2,
      totalCapacity: 4,
      occupiedCapacity: 2,
      remainingCapacity: 2,
      trainingPathNames: ["Profesorado"],
    },
    {
      instrumentId: "22222222-2222-4222-8222-222222222222",
      instrumentName: "Violín",
      classCount: 1,
      courseCount: 1,
      uniqueStudentCount: 1,
      totalCapacity: 2,
      occupiedCapacity: 1,
      remainingCapacity: 1,
      trainingPathNames: ["Profesorado"],
    },
    {
      instrumentId: "33333333-3333-4333-8333-333333333333",
      instrumentName: "Flauta",
      classCount: 0,
      courseCount: 0,
      uniqueStudentCount: 0,
      totalCapacity: null,
      occupiedCapacity: 0,
      remainingCapacity: null,
      trainingPathNames: [],
    },
  ],
};

describe("InstrumentAvailabilityOverview", () => {
  it("shows unique student counts, capacity summaries, zero-student instruments and detail links", async () => {
    const user = userEvent.setup();

    render(<InstrumentAvailabilityOverview report={report} filters={filters} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText("Piano")).toBeInTheDocument();
    expect(within(rows[0]).getByText("2 / 4 (2 disp.)")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Flauta")).toBeInTheDocument();
    expect(within(rows[2]).getAllByText("0")).toHaveLength(2);

    const detailLink = screen.getByRole("link", { name: "Ver detalle de Piano" });

    expect(detailLink).toHaveAttribute(
      "href",
      `/reports?report=instruments&academicYearId=${filters.academicYearId}&trainingPathId=${filters.trainingPathId}&instrumentId=11111111-1111-4111-8111-111111111111`,
    );

    await user.type(screen.getByRole("searchbox", { name: "Buscar instrumento o trayecto" }), "flauta");

    expect(screen.getAllByRole("row").slice(1)).toHaveLength(1);
    expect(screen.getByText("Flauta")).toBeInTheDocument();
  });

  it("renders an empty state when there are no instruments", () => {
    render(
      <InstrumentAvailabilityOverview
        report={{ academicYear: 2026, instrumentCount: 0, totalUniqueStudents: 0, instruments: [] }}
        filters={filters}
      />,
    );

    expect(screen.getByText("Sin instrumentos para mostrar")).toBeInTheDocument();
  });
});
