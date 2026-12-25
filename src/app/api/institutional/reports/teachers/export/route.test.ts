import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";

import { GET } from "@app/api/institutional/reports/teachers/export/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const requester = {
  institutionId: "institution-from-session",
  userId: null,
  name: "Ana",
  lastName: "Paz",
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
};

beforeEach(() => {
  jest.resetAllMocks();
});

it("requests the full scoped teacher roster using the session institution", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...requester, permissions: [INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ] });
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ rows: [] }));

  const result = await GET(
    new Request("http://localhost/export?format=pdf&academicYearId=year&view=ROSTER&teacherId=teacher&classId=class&page=2&institutionId=other"),
  );

  expect(result.status).toBe(200);
  expect(result.headers.get("cache-control")).toBe("private, no-store");
  const [path] = jest.mocked(institutionalApiFetch).mock.calls[0];

  const url = new URL(path, "http://localhost");

  expect(url.pathname).toBe("/api/v1/institutions/institution-from-session/academic-reports/teachers/export/pdf-data");
  expect(Object.fromEntries(url.searchParams)).toEqual({ academicYearId: "year", view: "ROSTER", teacherId: "teacher", classId: "class" });
});

it("denies a user whose report permission is limited to instruments", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...requester, permissions: [INSTITUTIONAL_PERMISSION.REPORT_INSTRUMENTS_READ] });

  const result = await GET(new Request("http://localhost/export?format=xlsx"));

  expect(result.status).toBe(403);
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
