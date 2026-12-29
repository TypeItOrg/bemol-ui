import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";

import { GET as exportApplications } from "@app/api/institutional/reports/applications/export/route";
import { GET as exportInstruments } from "@app/api/institutional/reports/instruments/export/route";
import { GET as exportSpaceResults } from "@app/api/institutional/reports/space-results/export/route";
import { GET as exportHistory } from "@app/api/institutional/reports/student-history/export/route";
import { GET as searchHistory } from "@app/api/institutional/reports/student-history/search/route";
import { GET as exportTeachers } from "@app/api/institutional/reports/teachers/export/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const INSTITUTION_ID = "019e18e4-d919-76d8-9848-7f1b14e64452";
const YEAR_ID = "019e18e4-d919-76d8-9848-7f1b14e64453";
const INSTRUMENT_ID = "019e18e4-d919-76d8-9848-7f1b14e64454";
const CLASS_ID = "019e18e4-d919-76d8-9848-7f1b14e64455";
const fetchBackend = jest.mocked(institutionalApiFetch);
const fetchUser = jest.mocked(getInstitutionalUser);

function makeUser(permissions: InstitutionalUser["permissions"]): InstitutionalUser {
  return {
    institutionId: INSTITUTION_ID,
    userId: null,
    name: "Ana",
    lastName: "Paz",
    documentNumber: "00000001",
    roles: [],
    systemRoleCodes: [],
    permissions,
    capabilities: {
      canViewOwnEnrollmentApplications: false,
      canManageOwnEnrollmentApplications: false,
      canViewOwnFormation: false,
      canViewTeaching: false,
      canUpdateTeachingAcademicStatus: false,
    },
  };
}

beforeEach(() => jest.resetAllMocks());

describe("institutional report API routes", () => {
  it("scopes applications export to the session tenant with cutoff and strips pagination", async () => {
    fetchUser.mockResolvedValue(makeUser([INSTITUTIONAL_PERMISSION.REPORT_APPLICATIONS_READ]));
    fetchBackend.mockResolvedValue(Response.json({ rows: [] }));

    const response = await exportApplications(
      new Request(
        "http://localhost/export?format=pdf&academicYearId=year&trainingPathId=path&levelId=level&applicationStatus=REJECTED&asOf=2026-06-10T15%3A00%3A00Z&page=9&institutionId=foreign",
      ),
    );

    expect(response.status).toBe(200);
    const url = new URL(fetchBackend.mock.calls[0][0], "http://localhost");
    expect(url.pathname).toBe(`/api/v1/institutions/${INSTITUTION_ID}/academic-reports/applications/export/pdf-data`);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      academicYearId: "year",
      trainingPathId: "path",
      levelId: "level",
      applicationStatus: "REJECTED",
      asOf: "2026-06-10T15:00:00Z",
    });
  });

  it("proxies instruments XLSX bytes with private no-store headers and forwards API 403", async () => {
    fetchUser.mockResolvedValue(makeUser([INSTITUTIONAL_PERMISSION.REPORT_INSTRUMENTS_READ]));
    const bytes = new Uint8Array([80, 75, 3, 4]);
    fetchBackend.mockResolvedValueOnce(new Response(bytes, { headers: { "Content-Disposition": 'attachment; filename="instrumentos.xlsx"' } }));

    const response = await exportInstruments(
      new Request(
        `http://localhost/export?format=xlsx&view=ROSTER&academicYearId=${YEAR_ID}&instrumentId=${INSTRUMENT_ID}&classId=${CLASS_ID}&status=COMPLETED&institutionId=other&page=2&size=10`,
      ),
    );

    const url = new URL(fetchBackend.mock.calls[0][0], "http://localhost");
    expect(url.pathname).toBe(`/api/v1/institutions/${INSTITUTION_ID}/academic-reports/instruments/export/xlsx`);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      view: "ROSTER",
      academicYearId: YEAR_ID,
      instrumentId: INSTRUMENT_ID,
      classId: CLASS_ID,
      status: "COMPLETED",
    });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("content-disposition")).toContain("instrumentos.xlsx");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);

    fetchBackend.mockResolvedValueOnce(Response.json({ message: "Acceso denegado." }, { status: 403 }));
    const denied = await exportInstruments(
      new Request(`http://localhost/export?format=pdf&view=SUMMARY&academicYearId=${YEAR_ID}&search=Viol%C3%ADn`),
    );
    expect(fetchBackend.mock.calls[1][0]).toContain("export/pdf-data?");
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({ message: "Acceso denegado." });
  });

  it("exports space results and teacher rosters under the session institution without page caps", async () => {
    fetchUser.mockResolvedValue(makeUser([INSTITUTIONAL_PERMISSION.REPORT_SPACE_RESULTS_READ, INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ]));
    fetchBackend.mockResolvedValue(Response.json({ rows: [] }));

    const spaceResponse = await exportSpaceResults(
      new Request(
        "http://localhost/export?format=pdf&category=REGULARIZED&academicYearId=year&spaceId=space&studyPlanId=plan&levelId=level&page=4&institutionId=other",
      ),
    );
    expect(spaceResponse.status).toBe(200);
    const spaceUrl = new URL(fetchBackend.mock.calls[0][0], "http://localhost");
    expect(spaceUrl.pathname).toBe(`/api/v1/institutions/${INSTITUTION_ID}/academic-reports/space-results/export/pdf-data`);
    expect(Object.fromEntries(spaceUrl.searchParams)).toEqual({
      academicYearId: "year",
      studyPlanId: "plan",
      levelId: "level",
      spaceId: "space",
      category: "REGULARIZED",
    });

    const teacherResponse = await exportTeachers(
      new Request("http://localhost/export?format=pdf&academicYearId=year&view=ROSTER&teacherId=teacher&classId=class&page=2&institutionId=other"),
    );
    expect(teacherResponse.status).toBe(200);
    expect(teacherResponse.headers.get("cache-control")).toBe("private, no-store");
    const teacherUrl = new URL(fetchBackend.mock.calls[1][0], "http://localhost");
    expect(teacherUrl.pathname).toBe(`/api/v1/institutions/${INSTITUTION_ID}/academic-reports/teachers/export/pdf-data`);
    expect(Object.fromEntries(teacherUrl.searchParams)).toEqual({
      academicYearId: "year",
      view: "ROSTER",
      teacherId: "teacher",
      classId: "class",
    });
  });

  it("searches, loads options, and exports student history under the session institution", async () => {
    fetchUser.mockResolvedValue(makeUser([INSTITUTIONAL_PERMISSION.REPORT_STUDENT_HISTORY_READ]));
    fetchBackend.mockResolvedValue(Response.json({ items: [], page: 1 }));

    const searchResponse = await searchHistory(new Request("http://localhost/search?search=Lopez&page=1&size=20&institutionId=other"));
    expect(searchResponse.status).toBe(200);
    expect(searchResponse.headers.get("cache-control")).toBe("private, no-store");
    expect(fetchBackend.mock.calls[0][0]).toBe(
      `/api/v1/institutions/${INSTITUTION_ID}/academic-reports/student-history/students?page=1&size=20&search=Lopez`,
    );

    await searchHistory(new Request("http://localhost/search?kind=LEVEL&studentId=student&studyPlanId=plan"));
    expect(fetchBackend.mock.calls[1][0]).toBe(
      `/api/v1/institutions/${INSTITUTION_ID}/academic-reports/student-history/options?kind=LEVEL&studentId=student&studyPlanId=plan`,
    );

    const exportResponse = await exportHistory(
      new Request("http://localhost/export?format=pdf&studentId=student&levelId=level&academicStatus=PROMOTED&page=3&institutionId=other"),
    );
    expect(exportResponse.status).toBe(200);
    expect(fetchBackend.mock.calls[2][0]).toBe(
      `/api/v1/institutions/${INSTITUTION_ID}/academic-reports/student-history/export/pdf-data?studentId=student&levelId=level&academicStatus=PROMOTED`,
    );
  });

  it.each([
    ["applications", exportApplications, "http://localhost/export?format=xlsx", INSTITUTIONAL_PERMISSION.ENROLLMENT_APPLICATION_READ],
    [
      "instruments",
      exportInstruments,
      `http://localhost/export?format=pdf&view=SUMMARY&academicYearId=${YEAR_ID}`,
      INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ,
    ],
    ["space-results", exportSpaceResults, "http://localhost/export?format=xlsx", INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ],
    ["teachers", exportTeachers, "http://localhost/export?format=xlsx", INSTITUTIONAL_PERMISSION.REPORT_INSTRUMENTS_READ],
    ["student-history search", searchHistory, "http://localhost/search", INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ],
    ["student-history export", exportHistory, "http://localhost/export?format=xlsx", INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ],
  ])("rejects %s without its dedicated report permission", async (_label, handler, url, wrongPermission) => {
    fetchUser.mockResolvedValue(makeUser([wrongPermission]));

    const response = await handler(new Request(url));

    expect(response.status).toBe(403);
    expect(fetchBackend).not.toHaveBeenCalled();
  });
});
