import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { fetchAcademicOptionPage } from "@features/academic/services/academic-options.service";
import { InstrumentReportInstrumentFilter } from "@features/institutional-reports/components/instrument-report-filter-fields";
import { ReportTrainingPathFilter } from "@features/institutional-reports/components/report-training-path-filter";

jest.mock("@common/components/ui/data-table-navigation", () => ({ useDataTableNavigation: jest.fn() }));
jest.mock("@features/academic/services/academic-options.service", () => ({ fetchAcademicOptionPage: jest.fn() }));
jest.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: jest.requireActual("@/../test/utils/mock-virtualizer").mockVirtualizer,
}));

const institutionId = "33333333-3333-4333-8333-333333333333";
const academicYearId = "44444444-4444-4444-8444-444444444444";
const trainingPathId = "55555555-5555-4555-8555-555555555555";
const nextPath = { id: "66666666-6666-4666-8666-666666666666", name: "CAV" };
const instrument = { id: "77777777-7777-4777-8777-777777777777", name: "Flauta" };

function renderFilters() {
  const navigate = jest.fn();
  jest.mocked(useDataTableNavigation).mockReturnValue({ navigate, isPending: false });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReportTrainingPathFilter
        institutionId={institutionId}
        trainingPathId={trainingPathId}
        trainingPathName="Profesorado"
        operation="REPORT_INSTRUMENTS_READ"
      />
      <InstrumentReportInstrumentFilter
        institutionId={institutionId}
        academicYearId={academicYearId}
        instrumentId={instrument.id}
        instrumentName={instrument.name}
      />
    </QueryClientProvider>,
  );

  return navigate;
}

describe("InstrumentReportFilterFields", () => {
  it("requests the authorized instrument catalog for the selected cycle", async () => {
    const user = userEvent.setup();
    jest.mocked(fetchAcademicOptionPage).mockResolvedValue({ items: [instrument], nextPage: null });
    renderFilters();

    await user.click(screen.getByRole("combobox", { name: "Instrumento" }));
    await screen.findByRole("option", { name: "Flauta" });

    expect(fetchAcademicOptionPage).toHaveBeenCalledWith("instruments", "institutional", institutionId, expect.anything(), {
      academicYearId,
      operation: "REPORT_INSTRUMENTS_READ",
      active: "all",
    });
  });

  it("changes the detail instrument and clears only class and page selections", async () => {
    const user = userEvent.setup();
    const navigate = jest.fn();
    jest.mocked(useDataTableNavigation).mockReturnValue({ navigate, isPending: false });
    jest.mocked(fetchAcademicOptionPage).mockResolvedValue({ items: [instrument], nextPage: null });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <InstrumentReportInstrumentFilter institutionId={institutionId} academicYearId={academicYearId} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole("combobox", { name: "Instrumento" }));
    await user.click(await screen.findByRole("option", { name: "Flauta" }));

    expect(navigate).toHaveBeenCalledWith({ instrumentId: instrument.id, classId: undefined, classPage: undefined, page: undefined });
  });

  it("keeps the detail instrument and resets class and pagination when selecting another path", async () => {
    const user = userEvent.setup();
    jest.mocked(fetchAcademicOptionPage).mockResolvedValue({ items: [nextPath], nextPage: null });
    const navigate = renderFilters();

    await user.click(screen.getByRole("combobox", { name: "Trayecto" }));
    await user.click(await screen.findByRole("option", { name: "CAV" }));

    expect(navigate).toHaveBeenCalledWith({
      trainingPathId: nextPath.id,
      filterInstrumentId: undefined,
      page: undefined,
      classId: undefined,
      classPage: undefined,
      returnTo: undefined,
    });
  });
});
