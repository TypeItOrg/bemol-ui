import { getInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";

import { GET } from "@app/api/institutional/prerequisite-overrides/route";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({ getInstitutionalUser: jest.fn() }));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));

const id = "00000000-0000-4000-8000-000000000001";
const user: InstitutionalUser = {
  institutionId: id,
  userId: null,
  name: "Ana",
  lastName: "Pérez",
  documentNumber: "00000001",
  roles: [],
  systemRoleCodes: [],
  permissions: [INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_PREREQUISITE_OVERRIDE],
  capabilities: {
    canViewOwnEnrollmentApplications: false,
    canManageOwnEnrollmentApplications: false,
    canViewOwnFormation: false,
    canViewTeaching: false,
    canUpdateTeachingAcademicStatus: false,
  },
};
const base = "http://localhost/api/institutional/prerequisite-overrides";

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(getInstitutionalUser).mockResolvedValue(user);
});

it("proxies draft options with the session tenant and preserves the backend scope rejection", async () => {
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ message: "Recurso no encontrado." }, { status: 404 }));
  const response = await GET(new Request(`${base}?applicationId=${id}&size=20&search=Piano&institutionId=other`));

  expect(response.status).toBe(404);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    `/api/v1/institutions/${id}/enrollment-applications/${id}/prerequisite-override-courses?size=20&search=Piano`,
    expect.objectContaining({ signal: expect.anything() }),
  );
});

it("checks manual eligibility through the course-scoped endpoint", async () => {
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json({ eligible: false, requirements: [] }));
  const response = await GET(new Request(`${base}?studentId=${id}&courseId=${id}`));

  expect(response.status).toBe(200);
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    `/api/v1/institutions/${id}/course-enrollments/prerequisite-eligibility?studentId=${id}&courseId=${id}`,
    expect.anything(),
  );
});

it("rejects delegated sessions and ambiguous input before contacting the backend", async () => {
  jest.mocked(getInstitutionalUser).mockResolvedValueOnce({ ...user, delegated: true });
  expect((await GET(new Request(`${base}?applicationId=${id}&courseId=${id}`))).status).toBe(403);
  expect((await GET(new Request(`${base}?applicationId=${id}&courseId=${id}&studentId=${id}`))).status).toBe(400);
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
