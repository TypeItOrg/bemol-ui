import { buildPaginationSearchParams, PAGE_SIZE_OPTIONS, parsePaginationQuery } from "@common/utils/pagination-query.util";
import { getNextSort, getSortDirection, parseSortQuery, serializeSpringSort } from "@common/utils/sort-query.util";

const SORT_FIELDS = new Set(["name", "createdAt"] as const);
const DEFAULT_SORT = { field: "name", direction: "asc" } as const;

describe("pagination-query.util", () => {
  it("keeps the supported page sizes aligned with the table contract", () => {
    expect(PAGE_SIZE_OPTIONS).toEqual([10, 20, 30, 40, 50]);
  });

  it.each([10, 20, 30, 40, 50])("accepts page size %s", (size) => {
    expect(parsePaginationQuery({ page: "2", size: String(size), search: " piano " })).toEqual({ page: 2, size, search: "piano" });
  });

  it.each([undefined, "", "abc", "-1", "1.5", "Infinity"])("defaults an invalid page %s", (page) => {
    expect(parsePaginationQuery({ page })).toEqual({ page: 0, size: 10, search: "" });
  });

  it.each(["0", "7", "60", "20.5", "abc"])("defaults an unsupported page size %s", (size) => {
    expect(parsePaginationQuery({ page: "3", size })).toEqual({ page: 3, size: 10, search: "" });
  });

  it("uses the first repeated query value and trims search", () => {
    expect(parsePaginationQuery({ page: ["4", "9"], size: ["20", "30"], search: [" piano ", "guitarra"] })).toEqual({
      page: 4,
      size: 20,
      search: "piano",
    });
  });

  it("honors a caller's defaults within the shared page-size contract", () => {
    const options = { defaultPage: 1, defaultSize: 20 as const };

    expect(parsePaginationQuery({}, options)).toEqual({ page: 1, size: 20, search: "" });
    expect(parsePaginationQuery({ page: "0", size: "15" }, options)).toEqual({ page: 0, size: 20, search: "" });
    expect(parsePaginationQuery({ page: "0", size: "50" }, options)).toEqual({ page: 0, size: 50, search: "" });
  });

  it("serializes a trimmed search with URL encoding", () => {
    const params = buildPaginationSearchParams({ page: 2, size: 20, search: " piano & voz " });

    expect(Object.fromEntries(params)).toEqual({ page: "2", size: "20", search: "piano & voz" });
    expect(params.toString()).toBe("page=2&size=20&search=piano+%26+voz");
  });

  it.each([undefined, "", "   "])("omits an empty search %s", (search) => {
    expect(buildPaginationSearchParams({ page: 0, size: 10, search }).toString()).toBe("page=0&size=10");
  });
});

describe("sort-query.util", () => {
  it("returns a supported field and direction", () => {
    expect(parseSortQuery({ sortField: "createdAt", sortDirection: "desc" }, SORT_FIELDS, DEFAULT_SORT)).toEqual({
      field: "createdAt",
      direction: "desc",
    });
  });

  it("uses the default when either query param is missing, repeated, or unsupported", () => {
    expect(parseSortQuery({ sortField: "name" }, SORT_FIELDS, DEFAULT_SORT)).toEqual(DEFAULT_SORT);
    expect(parseSortQuery({ sortField: ["name", "createdAt"], sortDirection: "asc" }, SORT_FIELDS, DEFAULT_SORT)).toEqual(DEFAULT_SORT);
    expect(parseSortQuery({ sortField: "active", sortDirection: "desc" }, SORT_FIELDS, DEFAULT_SORT)).toEqual(DEFAULT_SORT);
    expect(parseSortQuery({ sortField: "name", sortDirection: "latest" }, SORT_FIELDS, DEFAULT_SORT)).toEqual(DEFAULT_SORT);
  });

  it("returns the current direction for the matching field", () => {
    expect(getSortDirection({ field: "name", direction: "asc" }, "name")).toBe("asc");
    expect(getSortDirection({ field: "name", direction: "asc" }, "createdAt")).toBeUndefined();
  });

  it("uses the default direction when sorting a new field and toggles the current field", () => {
    expect(getNextSort({ field: "createdAt", direction: "desc" }, "name")).toEqual({ field: "name", direction: "asc" });
    expect(getNextSort({ field: "name", direction: "asc" }, "createdAt", "desc")).toEqual({ field: "createdAt", direction: "desc" });
    expect(getNextSort({ field: "name", direction: "asc" }, "name")).toEqual({ field: "name", direction: "desc" });
    expect(getNextSort({ field: "name", direction: "desc" }, "name")).toEqual({ field: "name", direction: "asc" });
  });

  it("keeps the Spring Data wire format at the HTTP boundary", () => {
    expect(serializeSpringSort({ field: "createdAt", direction: "desc" })).toBe("createdAt,desc");
  });
});
