import { academicApiFetch } from "@features/academic/services/academic-api-fetch.service";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";

import { GET as getAdminAcademicOptions } from "@app/api/admin/academic/options/[resource]/route";
import { GET as getInstitutionalAcademicOptions } from "@app/api/institutional/academic/options/[resource]/route";

jest.mock("@features/academic/services/academic-api-fetch.service", () => ({
  academicApiFetch: jest.fn(),
}));

describe("academic options routes", () => {
  const academicApiFetchMock = jest.mocked(academicApiFetch);
  const institutionId = "019e18e4-d919-76d8-9848-7f1b14e64452";

  beforeEach(() => academicApiFetchMock.mockReset());

  it.each([
    {
      get: getAdminAcademicOptions,
      routePath: "/api/admin/academic/options/training-paths",
      scope: AcademicScope.ADMIN,
      backendBasePath: `/api/v1/admin/institutions/${institutionId}`,
      conflictingScope: AcademicScope.INSTITUTIONAL,
    },
    {
      get: getInstitutionalAcademicOptions,
      routePath: "/api/institutional/academic/options/training-paths",
      scope: AcademicScope.INSTITUTIONAL,
      backendBasePath: `/api/v1/institutions/${institutionId}`,
      conflictingScope: AcademicScope.ADMIN,
    },
  ])("uses the $scope session selected by the route", async ({ get, routePath, scope, backendBasePath, conflictingScope }) => {
    academicApiFetchMock.mockResolvedValue(Response.json({ items: [], page: 1, totalPages: 1 }));
    const request = new Request(
      `http://localhost${routePath}?institutionId=${institutionId}&page=1&size=20&search=Tecnicatura&scope=${conflictingScope}`,
    );

    const response = await get(request, {
      params: Promise.resolve({ resource: "training-paths" }),
    });

    expect(response.status).toBe(200);
    expect(academicApiFetchMock).toHaveBeenCalledTimes(1);

    const call = academicApiFetchMock.mock.calls[0];
    expect(call).toBeDefined();

    if (!call) {
      return;
    }

    const [receivedScope, receivedPath, receivedInit] = call;
    const receivedUrl = new URL(receivedPath, "http://localhost");

    expect(receivedScope).toBe(scope);
    expect(receivedUrl.pathname).toBe(`${backendBasePath}/academic-options/training-paths`);
    expect(Object.fromEntries(receivedUrl.searchParams)).toEqual({
      active: "true",
      deleted: "false",
      page: "1",
      search: "Tecnicatura",
      size: "20",
      sort: "name,asc",
    });
    expect(receivedInit).toEqual({ signal: request.signal });
  });

  it.each(["REPORT_INSTRUMENTS_READ", "REPORT_TEACHERS_READ"])("forwards the %s operation when listing cycles", async (operation) => {
    academicApiFetchMock.mockResolvedValue(Response.json({ items: [] }));
    const request = new Request(
      `http://localhost/api/institutional/academic/options/academic-years?institutionId=${institutionId}&active=all&operation=${operation}`,
    );

    const response = await getInstitutionalAcademicOptions(request, { params: Promise.resolve({ resource: "academic-years" }) });

    expect(response.status).toBe(200);
    const [scope, path] = academicApiFetchMock.mock.calls[0] ?? [];
    expect(scope).toBe(AcademicScope.INSTITUTIONAL);
    expect(new URL(path ?? "", "http://localhost").searchParams.get("operation")).toBe(operation);
  });

  it("requests report instruments for the selected cycle and path through the institutional session", async () => {
    academicApiFetchMock.mockResolvedValue(Response.json({ items: [] }));
    const academicYearId = "019e18e4-d919-76d8-9848-7f1b14e64453";
    const trainingPathId = "019e18e4-d919-76d8-9848-7f1b14e64454";
    const request = new Request(
      `http://localhost/api/institutional/academic/options/instruments?institutionId=${institutionId}&operation=REPORT_INSTRUMENTS_READ&academicYearId=${academicYearId}&trainingPathId=${trainingPathId}&search=Flauta&page=1`,
    );

    const response = await getInstitutionalAcademicOptions(request, { params: Promise.resolve({ resource: "instruments" }) });

    expect(response.status).toBe(200);
    const [scope, path] = academicApiFetchMock.mock.calls[0] ?? [];
    const url = new URL(path ?? "", "http://localhost");
    expect(scope).toBe(AcademicScope.INSTITUTIONAL);
    expect(url.pathname).toBe(`/api/v1/institutions/${institutionId}/academic-reports/instruments/options`);
    expect(url.searchParams.get("academicYearId")).toBe(academicYearId);
    expect(url.searchParams.get("trainingPathId")).toBe(trainingPathId);
    expect(url.searchParams.get("search")).toBe("Flauta");
    expect(url.searchParams.get("page")).toBe("1");
  });

  it("rejects an unsupported option resource", async () => {
    const request = new Request(`http://localhost/api/institutional/academic/options/courses?institutionId=${institutionId}`);

    const response = await getInstitutionalAcademicOptions(request, {
      params: Promise.resolve({ resource: "courses" }),
    });

    expect(response.status).toBe(400);
    expect(academicApiFetchMock).not.toHaveBeenCalled();
  });
});
