import { render, screen } from "@testing-library/react";

import { TeacherReportTable } from "@features/institutional-reports/components/teacher-report-table";

jest.mock("@common/components/ui/data-table-navigation", () => ({
  useDataTableNavigation: () => ({ isPending: false, navigate: jest.fn() }),
}));

it("links a teacher with zero students to their detail and keeps the list filters", () => {
  const returnTo = "/reports?report=teachers&academicYearId=year&trainingPathId=path&search=Ana&page=2&size=20";

  render(
    <TeacherReportTable
      academicYearId="year"
      trainingPathId="path"
      returnTo={returnTo}
      hasSearch
      data={{ items: [{ id: "teacher", firstName: "Ana", lastName: "Paz", count: 0 }], page: 2, size: 20, totalItems: 41, totalPages: 3 }}
    />,
  );

  const details = screen.getByRole("link", { name: "Ver detalle de Ana Paz" });

  const href = new URL(details.getAttribute("href") ?? "", "http://localhost");

  expect(href.searchParams.get("teacherId")).toBe("teacher");
  expect(href.searchParams.get("returnTo")).toBe(returnTo);
  expect(screen.getByRole("cell", { name: "0" })).toBeInTheDocument();
});
