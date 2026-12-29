import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";

import { InstrumentReportExportMenu } from "@features/institutional-reports/components/instrument-report-export-menu";
import { renderReportPdf } from "@features/institutional-reports/utils/render-report-pdf.util";

jest.mock("@common/components/ui/data-table-navigation", () => ({ useDataTableNavigation: () => ({ isPending: false }) }));
jest.mock("@features/institutional-reports/utils/render-report-pdf.util", () => ({ renderReportPdf: jest.fn() }));
jest.mock("sonner", () => ({ toast: { error: jest.fn() } }));

const institutionId = "019e18e4-d919-76d8-9848-7f1b14e64452";
const filters = { view: "SUMMARY", academicYearId: "019e18e4-d919-76d8-9848-7f1b14e64453", search: "Violín" } as const;

beforeEach(() => {
  global.fetch = jest.fn();
  URL.createObjectURL = jest.fn(() => "blob:report");
  URL.revokeObjectURL = jest.fn();
});

afterEach(() => jest.restoreAllMocks());

it("opens the authorized PDF in a new tab with the applied search even when there are no matches", async () => {
  const data = {
    report: {
      title: "Instrumentos",
      fileName: "instrumentos-2026",
      cutoffUtc: "2026-12-23T00:00:00",
      filters: { "Ciclo lectivo": 2026 },
      columns: ["Instrumento"],
      totalRows: 0,
    },
    institution: { name: "Conservatorio", address: "Sin informar", phone: "Sin informar", email: "Sin informar" },
    rows: [],
  };

  jest.mocked(fetch).mockResolvedValue(Response.json(data));
  jest.mocked(renderReportPdf).mockResolvedValue(new Blob(["%PDF"], { type: "application/pdf" }));
  const replace = jest.fn();
  const tab = { location: { replace }, opener: window as Window | null, closed: false };
  const open = jest.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  const user = userEvent.setup();

  render(<InstrumentReportExportMenu institutionId={institutionId} filters={filters} />);

  await user.click(screen.getByRole("button", { name: "Exportar" }));
  await user.click(screen.getByRole("menuitem", { name: /PDF/ }));

  await waitFor(() => expect(replace).toHaveBeenCalledWith("blob:report"));
  expect(open).toHaveBeenCalledWith("about:blank", "_blank");
  expect(tab.opener).toBeNull();
  const [path] = jest.mocked(fetch).mock.calls[0];

  expect(Object.fromEntries(new URL(String(path), "http://localhost").searchParams)).toEqual({ format: "pdf", ...filters });
  expect(renderReportPdf).toHaveBeenCalledWith(data, `/api/public/institutions/${institutionId}/logo`);
  expect(click).not.toHaveBeenCalled();
});

it("shows the revoked-permission response without downloading an Excel file", async () => {
  jest.mocked(fetch).mockResolvedValue(Response.json({ message: "Acceso denegado." }, { status: 403 }));
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  const user = userEvent.setup();

  render(<InstrumentReportExportMenu institutionId={institutionId} filters={filters} />);

  await user.click(screen.getByRole("button", { name: "Exportar" }));
  await user.click(screen.getByRole("menuitem", { name: "Excel" }));

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Acceso denegado."));
  expect(click).not.toHaveBeenCalled();
});
