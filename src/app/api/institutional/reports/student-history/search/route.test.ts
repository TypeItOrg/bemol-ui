import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";

import { GET as exportHistory } from "@app/api/institutional/reports/student-history/export/route";
import { GET as searchHistory } from "@app/api/institutional/reports/student-history/search/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const person = {
  institutionId: "session-institution",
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

it("searches and paginates by the report permission in the session institution", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...person, permissions: [INSTITUTIONAL_PERMISSION.REPORT_STUDENT_HISTORY_READ] });
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ items: [], page: 1 }));

  const response = await searchHistory(new Request("http://localhost/search?search=Lopez&page=1&size=20&institutionId=other"));
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(jest.mocked(institutionalApiFetch).mock.calls[0][0]).toBe(
    "/api/v1/institutions/session-institution/academic-reports/student-history/students?page=1&size=20&search=Lopez",
  );

  await searchHistory(new Request("http://localhost/search?kind=LEVEL&studentId=student&studyPlanId=plan"));
  expect(jest.mocked(institutionalApiFetch).mock.calls[1][0]).toBe(
    "/api/v1/institutions/session-institution/academic-reports/student-history/options?kind=LEVEL&studentId=student&studyPlanId=plan",
  );
});

it("exports PDF data with the same filters and omits listing pagination", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...person, permissions: [INSTITUTIONAL_PERMISSION.REPORT_STUDENT_HISTORY_READ] });
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ rows: [] }));

  const response = await exportHistory(
    new Request("http://localhost/export?format=pdf&studentId=student&levelId=level&academicStatus=PROMOTED&page=3&institutionId=other"),
  );

  expect(response.status).toBe(200);
  expect(jest.mocked(institutionalApiFetch).mock.calls[0][0]).toBe(
    "/api/v1/institutions/session-institution/academic-reports/student-history/export/pdf-data?studentId=student&levelId=level&academicStatus=PROMOTED",
  );
});

it("denies both endpoints when the user has access to the teachers report only", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...person, permissions: [INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ] });

  expect((await searchHistory(new Request("http://localhost/search"))).status).toBe(403);
  expect((await exportHistory(new Request("http://localhost/export?format=xlsx"))).status).toBe(403);
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
