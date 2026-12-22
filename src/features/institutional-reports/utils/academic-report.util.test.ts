import { getReportHref, paginateReport } from "@features/institutional-reports/utils/academic-report.util";

describe("academic report utilities", () => {
  it("builds links only with the chosen parameters", () => {
    expect(getReportHref({})).toBe("/reports");
    expect(getReportHref({ academicYearId: "1", report: "instruments", instrumentId: "2" })).toBe(
      "/reports?academicYearId=1&report=instruments&instrumentId=2",
    );
  });

  it("searches without accents before splitting in pages", () => {
    const names = ["Violín", "Piano", "Violonchelo", "Viola"];
    const page = (search: string, number: number) => paginateReport(names, (name) => name, search, { page: number, size: 2 });

    expect(page("VIOLIN", 0)).toMatchObject({ items: ["Violín"], totalItems: 1, totalPages: 1 });
    expect(page("viol", 1)).toEqual({ items: ["Viola"], page: 1, size: 2, totalItems: 3, totalPages: 2 });
    expect(page("", 0).totalItems).toBe(4);
  });
});
