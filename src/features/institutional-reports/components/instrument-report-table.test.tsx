import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";

import { InstrumentReportTable } from "@features/institutional-reports/components/instrument-report-table";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";

jest.mock("next/navigation", () => ({
  usePathname: () => "/reports",
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function renderTable(items: InstrumentEnrollmentCount[], hasSearch = false): void {
  render(
    <DataTableNavigationProvider>
      <InstrumentReportTable
        academicYearId="1"
        data={{ items, page: 0, size: 10, totalItems: items.length, totalPages: items.length }}
        hasSearch={hasSearch}
      />
    </DataTableNavigationProvider>,
  );
}

describe("InstrumentReportTable", () => {
  it("opens the detail of an instrument from its actions", async () => {
    const user = userEvent.setup();
    renderTable([{ instrumentId: "2", instrumentName: "Piano", instrumentIcon: "PIANO", enrolledStudents: 1, totalStudents: 1200 }]);

    expect(screen.getByRole("cell", { name: "1.200" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Abrir acciones de Piano" }));

    expect(screen.getByRole("menuitem", { name: "Ver detalle" })).toHaveAttribute(
      "href",
      "/reports?academicYearId=1&report=instruments&instrumentId=2",
    );
  });

  it("tells a search without results from a cycle without instruments", () => {
    renderTable([], true);

    expect(screen.getByText("No se encontraron instrumentos")).toBeInTheDocument();
  });
});
