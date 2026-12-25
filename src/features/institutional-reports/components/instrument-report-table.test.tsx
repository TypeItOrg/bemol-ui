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

function renderTable(
  items: InstrumentEnrollmentCount[],
  hasSearch = false,
  page = 0,
  search?: string,
  trainingPathId?: string,
  filterInstrumentId?: string,
): void {
  render(
    <DataTableNavigationProvider>
      <InstrumentReportTable
        academicYearId="1"
        data={{ items, page, size: 10, totalItems: page * 10 + items.length, totalPages: page + items.length }}
        hasSearch={hasSearch}
        search={search}
        trainingPathId={trainingPathId}
        filterInstrumentId={filterInstrumentId}
      />
    </DataTableNavigationProvider>,
  );
}

describe("InstrumentReportTable", () => {
  it("opens the detail of an instrument from its actions", async () => {
    const user = userEvent.setup();
    renderTable([{ instrumentId: "2", instrumentName: "Piano", instrumentIcon: "PIANO", enrolledStudents: 1, totalStudents: 1200, hasOffer: true }]);

    expect(screen.getByRole("cell", { name: "1.200" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Abrir acciones de Piano" }));

    expect(screen.getByRole("menuitem", { name: "Ver detalle" })).toHaveAttribute(
      "href",
      "/reports?academicYearId=1&report=instruments&instrumentId=2",
    );
  });

  it("preserves the selected cycle, page and search in the detail return link", async () => {
    const user = userEvent.setup();
    renderTable(
      [{ instrumentId: "2", instrumentName: "Piano", instrumentIcon: "PIANO", enrolledStudents: 1, totalStudents: 3, hasOffer: true }],
      true,
      2,
      "Piano",
      "trayecto",
      "2",
    );
    await user.click(screen.getByRole("button", { name: "Abrir acciones de Piano" }));

    const href = screen.getByRole("menuitem", { name: "Ver detalle" }).getAttribute("href") ?? "";
    const url = new URL(href, "http://localhost");
    expect(url.searchParams.get("trainingPathId")).toBe("trayecto");
    expect(url.searchParams.get("returnTo")).toBe(
      "/reports?academicYearId=1&report=instruments&trainingPathId=trayecto&filterInstrumentId=2&page=2&size=10&search=Piano",
    );
  });

  it("shows zero for both an empty class and a catalog instrument without an offer", () => {
    renderTable([
      { instrumentId: "2", instrumentName: "Piano", instrumentIcon: "PIANO", enrolledStudents: 0, totalStudents: 0, hasOffer: true },
      { instrumentId: "3", instrumentName: "Flauta", instrumentIcon: "PIANO", enrolledStudents: 0, totalStudents: 0, hasOffer: false },
    ]);

    expect(screen.getByText("Sin estudiantes")).toBeInTheDocument();
    expect(screen.getByText("Sin oferta")).toBeInTheDocument();
    expect(screen.getAllByRole("cell", { name: "0" })).toHaveLength(4);
    expect(screen.getByRole("button", { name: "Abrir acciones de Piano" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir acciones de Flauta" })).toBeInTheDocument();
  });

  it("tells a search without results from a cycle without instruments", () => {
    renderTable([], true);

    expect(screen.getByText("No se encontraron instrumentos")).toBeInTheDocument();
  });
});
