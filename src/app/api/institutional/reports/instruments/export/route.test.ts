import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";

import { GET } from "@app/api/institutional/reports/instruments/export/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const institutionId = "019e18e4-d919-76d8-9848-7f1b14e64452";
const year = "019e18e4-d919-76d8-9848-7f1b14e64453";
const instrument = "019e18e4-d919-76d8-9848-7f1b14e64454";
const classId = "019e18e4-d919-76d8-9848-7f1b14e64455";
const fetchBackend = jest.mocked(institutionalApiFetch);
const fetchUser = jest.mocked(getInstitutionalUser);
const user = {
  institutionId,
  userId: null,
  name: "Ana",
  lastName: "Suárez",
  documentNumber: "00000001",
  roles: [],
  systemRoleCodes: [],
  capabilities: {
    canViewOwnEnrollmentApplications: false,
    canManageOwnEnrollmentApplications: false,
    canViewOwnFormation: false,
    canViewTeaching: false,
    canUpdateTeachingAcademicStatus: false,
  },
  permissions: [INSTITUTIONAL_PERMISSION.REPORT_INSTRUMENTS_READ],
} satisfies NonNullable<Awaited<ReturnType<typeof getInstitutionalUser>>>;

beforeEach(() => {
  jest.resetAllMocks();
  fetchUser.mockResolvedValue(user);
});

it("proxies XLSX bytes under the session institution with only report filters", async () => {
  const bytes = new Uint8Array([80, 75, 3, 4]);

  fetchBackend.mockResolvedValue(new Response(bytes, { headers: { "Content-Disposition": 'attachment; filename="instrumentos.xlsx"' } }));

  const response = await GET(
    new Request(
      `http://localhost/export?format=xlsx&view=ROSTER&academicYearId=${year}&instrumentId=${instrument}&classId=${classId}&status=COMPLETED&institutionId=other&page=2&size=10`,
    ),
  );

  const [path] = fetchBackend.mock.calls[0];

  const url = new URL(path, "http://localhost");

  expect(url.pathname).toBe(`/api/v1/institutions/${institutionId}/academic-reports/instruments/export/xlsx`);
  expect(Object.fromEntries(url.searchParams)).toEqual({
    view: "ROSTER",
    academicYearId: year,
    instrumentId: instrument,
    classId,
    status: "COMPLETED",
  });
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("content-disposition")).toContain("instrumentos.xlsx");
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
});

it("passes through authorization changes detected by the API when asking for PDF data", async () => {
  fetchBackend.mockResolvedValue(Response.json({ message: "Acceso denegado." }, { status: 403 }));

  const response = await GET(new Request(`http://localhost/export?format=pdf&view=SUMMARY&academicYearId=${year}&search=Viol%C3%ADn`));

  expect(fetchBackend.mock.calls[0][0]).toContain("export/pdf-data?");
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({ message: "Acceso denegado." });
});

it("rejects exports if the session has only the general enrollment permission", async () => {
  fetchUser.mockResolvedValue({ ...user, permissions: [INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ] });

  const response = await GET(new Request(`http://localhost/export?format=pdf&view=SUMMARY&academicYearId=${year}`));

  expect(response.status).toBe(403);
  expect(fetchBackend).not.toHaveBeenCalled();
});
