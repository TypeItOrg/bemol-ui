import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";

import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";

jest.mock("next/navigation", () => ({
  usePathname: () => "/reports",
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("ReportAcademicYearFilter", () => {
  it("focuses the selector without opening it when its label is clicked", async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DataTableNavigationProvider>
          <ReportAcademicYearFilter
            institutionId="33333333-3333-4333-8333-333333333333"
            academicYear={{ id: "1", year: 2026 }}
            operation="REPORT_TEACHERS_READ"
          />
        </DataTableNavigationProvider>
      </QueryClientProvider>,
    );
    const trigger = screen.getByRole("combobox", { name: "Ciclo lectivo" });

    await user.click(screen.getByText("Ciclo lectivo"));

    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
