import { demographicQuery, demographicRangesError } from "@features/institutional-reports/utils/demographic-report-query.util";

it("accepts inclusive adjacent groups and ages with equal endpoints", () => {
  expect(
    demographicRangesError([
      ["18", "100"],
      ["9", "9"],
      ["10", "17"],
    ]),
  ).toBeUndefined();
});

it("rejects shared endpoints and incomplete ranges", () => {
  expect(
    demographicRangesError([
      ["12", "17"],
      ["8", "12"],
    ]),
  ).toMatch(/superponerse/);
  expect(demographicRangesError([["18", ""]])).toMatch(/Completá/);
});

it("keeps the applied ranges and frozen report period in the export URL", () => {
  const filters = demographicQuery({
    academicYearId: "cycle",
    startDate: "2026-03-01",
    endDate: "2026-06-12",
    asOf: "2026-06-12T15:25:00Z",
    ageRanges: "9-9,12-17",
    page: "2",
  });

  expect(Object.fromEntries(filters)).toEqual({
    academicYearId: "cycle",
    startDate: "2026-03-01",
    endDate: "2026-06-12",
    asOf: "2026-06-12T15:25:00Z",
    ageRanges: "9-9,12-17",
  });
});
