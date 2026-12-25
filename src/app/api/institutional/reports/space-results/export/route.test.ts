import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";

import { GET } from "@app/api/institutional/reports/space-results/export/route";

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

it("exports a result category with the same scoped filters and no page cap from the browser", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...person, permissions: [INSTITUTIONAL_PERMISSION.REPORT_SPACE_RESULTS_READ] });
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ rows: [] }));
  const response = await GET(
    new Request(
      "http://localhost/export?format=pdf&category=REGULARIZED&academicYearId=year&spaceId=space&studyPlanId=plan&levelId=level&page=4&institutionId=other",
    ),
  );

  expect(response.status).toBe(200);
  const [path] = jest.mocked(institutionalApiFetch).mock.calls[0];

  const url = new URL(path, "http://localhost");

  expect(url.pathname).toBe("/api/v1/institutions/session-institution/academic-reports/space-results/export/pdf-data");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    academicYearId: "year",
    studyPlanId: "plan",
    levelId: "level",
    spaceId: "space",
    category: "REGULARIZED",
  });
});

it("denies export with a teaching report permission alone", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValue({ ...person, permissions: [INSTITUTIONAL_PERMISSION.REPORT_TEACHERS_READ] });
  const response = await GET(new Request("http://localhost/export?format=xlsx"));

  expect(response.status).toBe(403);
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
