import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";

import { GET } from "@app/api/institutional/reports/applications/export/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const user: InstitutionalUser = {
  institutionId: "session",
  userId: null,
  name: "Ana",
  lastName: "Paz",
  documentNumber: "00000001",
  roles: [],
  systemRoleCodes: [],
  permissions: [INSTITUTIONAL_PERMISSION.REPORT_APPLICATIONS_READ],
  capabilities: {
    canViewOwnEnrollmentApplications: false,
    canManageOwnEnrollmentApplications: false,
    canViewOwnFormation: false,
    canViewTeaching: false,
    canUpdateTeachingAcademicStatus: false,
  },
};

beforeEach(() => jest.resetAllMocks());

it("uses the session tenant, the generated cutoff and the same filters for a full download", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue(user);
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ rows: [] }));
  const response = await GET(
    new Request(
      "http://localhost/export?format=pdf&academicYearId=year&trainingPathId=path&levelId=level&applicationStatus=REJECTED&asOf=2026-06-10T15%3A00%3A00Z&page=9&institutionId=foreign",
    ),
  );
  expect(response.status).toBe(200);

  const [path] = jest.mocked(institutionalApiFetch).mock.calls[0];
  const url = new URL(path, "http://localhost");
  expect(url.pathname).toBe("/api/v1/institutions/session/academic-reports/applications/export/pdf-data");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    academicYearId: "year",
    trainingPathId: "path",
    levelId: "level",
    applicationStatus: "REJECTED",
    asOf: "2026-06-10T15:00:00Z",
  });
});

it("rejects downloads with only the general application permission", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...user, permissions: [INSTITUTIONAL_PERMISSION.ENROLLMENT_APPLICATION_READ] });
  const response = await GET(new Request("http://localhost/export?format=xlsx"));
  expect(response.status).toBe(403);
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
