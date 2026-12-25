import { render, screen } from "@testing-library/react";

import { ApprovalReportTable } from "@features/institutional-reports/components/approval-report-table";

jest.mock("@common/components/ui/data-table-navigation", () => ({
  useDataTableNavigation: () => ({ isPending: false, navigate: jest.fn() }),
}));

it("shows results without approvals and opens each roster with the same filters", () => {
  const filters = { academicYearId: "year", trainingPathId: "path", studyPlanId: "plan", levelId: "level" };

  const returnTo = "/reports?report=approvals&academicYearId=year&trainingPathId=path&studyPlanId=plan&levelId=level&search=Armonía&page=1";

  render(
    <ApprovalReportTable
      filters={filters}
      returnTo={returnTo}
      hasSearch
      data={{
        items: [
          {
            id: "space",
            name: "Armonía",
            studyPlanName: "Plan 2026",
            studyPlanVersion: 2,
            trainingPathName: "Profesorado",
            academicLevelName: "Tercero",
            count: 0,
            regularizedCount: 3,
          },
        ],
        page: 1,
        size: 10,
        totalItems: 11,
        totalPages: 2,
      }}
    />,
  );

  const regularized = screen.getByRole("link", { name: /nómina de regularizados de Armonía/ });

  const approved = screen.getByRole("link", { name: /nómina de aprobados de Armonía/ });

  const url = new URL(regularized.getAttribute("href") ?? "", "http://localhost");

  expect(Object.fromEntries(url.searchParams)).toEqual({ ...filters, report: "approvals", spaceId: "space", category: "REGULARIZED", returnTo });
  expect(regularized).toHaveTextContent("3");
  expect(approved).toHaveTextContent("0");
  expect(approved).toHaveAttribute("href", expect.stringContaining("category=APPROVED"));
});
