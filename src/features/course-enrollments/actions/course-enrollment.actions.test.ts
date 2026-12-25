import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { INVALID_ACTION_ARGUMENTS } from "@common/utils/action-argument.util";

import {
  createManualCourseEnrollmentAction,
  createManualEnrollmentWithOverrideAction,
  rejectApplicationCourseAction,
  withdrawCourseEnrollmentAction,
  updateCourseAcademicStatusAction,
} from "@features/course-enrollments/actions/course-enrollment.actions";
import { rejectPlatformApplicationCourseAction } from "@features/course-enrollments/actions/platform-course-enrollment.actions";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";
import { platformApiFetch } from "@features/platform-auth/services/platform-api-fetch.service";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));
jest.mock("next/navigation", () => ({
  redirect: jest.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({
  institutionalApiFetch: jest.fn(),
}));
jest.mock("@features/platform-auth/services/platform-api-fetch.service", () => ({
  platformApiFetch: jest.fn(),
}));
jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({
  requireInstitutionalUser: jest.fn().mockResolvedValue({ institutionId: "00000000-0000-4000-8000-000000000001" }),
}));
jest.mock("@features/platform-auth/services/get-platform-account.service", () => ({
  requirePlatformAccount: jest.fn(),
}));

const ID = "00000000-0000-4000-8000-000000000001";
const user: InstitutionalUser = {
  institutionId: ID,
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

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(institutionalApiFetch).mockResolvedValue(new Response(null, { status: 201 }));
});

it("records teacher results through the class-scoped endpoint", async () => {
  await expect(updateCourseAcademicStatusAction(ID, "PASSED", "Resultado", 1, ID)).resolves.toEqual({});
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    `/api/v1/institutions/${ID}/teacher/classes/${ID}/enrollments/${ID}/academic-status`,
    expect.objectContaining({ method: "PATCH", body: JSON.stringify({ status: "PASSED", reason: "Resultado", expectedVersion: 1 }) }),
  );
});

it.each([null, undefined, 123, {}, [], "", "   "])("rejects invalid remote reasons without throwing: %p", async (value) => {
  const reason = value as unknown as string;
  await expect(rejectApplicationCourseAction(ID, ID, 0, reason)).resolves.toEqual({
    error: INVALID_ACTION_ARGUMENTS,
  });
  await expect(withdrawCourseEnrollmentAction(ID, "VOLUNTARY", reason, 0)).resolves.toEqual({
    error: INVALID_ACTION_ARGUMENTS,
  });
  await expect(updateCourseAcademicStatusAction(ID, "PASSED", reason, 0)).resolves.toEqual({
    error: INVALID_ACTION_ARGUMENTS,
  });
  await expect(rejectPlatformApplicationCourseAction(ID, ID, ID, 0, reason)).resolves.toEqual({
    error: INVALID_ACTION_ARGUMENTS,
  });
  expect(institutionalApiFetch).not.toHaveBeenCalled();
  expect(platformApiFetch).not.toHaveBeenCalled();
});

it("continues sending valid reasons", async () => {
  await expect(withdrawCourseEnrollmentAction(ID, "VOLUNTARY", "Baja solicitada", 0)).resolves.toEqual({});
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    expect.stringContaining("/withdraw"),
    expect.objectContaining({
      body: JSON.stringify({ type: "VOLUNTARY", reason: "Baja solicitada", expectedVersion: 0 }),
    }),
  );
  expect(revalidatePath).toHaveBeenCalledWith("/course-enrollments");
  expect(revalidatePath).toHaveBeenCalledWith("/(institutional)/self-service/[personId]/courses", "page");
  expect(revalidatePath).toHaveBeenCalledWith("/my-teaching");
});

it("refreshes the teacher views after an academic result change", async () => {
  await expect(updateCourseAcademicStatusAction(ID, "PASSED", "Aprobado", 1)).resolves.toEqual({});

  expect(revalidatePath).toHaveBeenCalledWith("/course-enrollments");
  expect(revalidatePath).toHaveBeenCalledWith("/(institutional)/self-service/[personId]/courses", "page");
  expect(revalidatePath).toHaveBeenCalledWith("/my-teaching");
});

function manualForm(returnTo: string): FormData {
  const data = new FormData();
  data.set("studentId", ID);
  data.set("courseId", ID);
  data.set("courseClassId", ID);
  data.set("assignments", JSON.stringify([{ classScheduleId: ID, individualSlotId: null }]));
  data.set("returnTo", returnTo);

  return data;
}

it("redirects a successful manual enrollment to the original filtered page", async () => {
  const origin = "/course-enrollments?page=2&size=30&status=ENROLLED&academicStatus=IN_PROGRESS";
  await expect(createManualCourseEnrollmentAction(manualForm(origin))).rejects.toThrow("NEXT_REDIRECT");
  expect(revalidatePath).toHaveBeenCalledWith("/course-enrollments");
  expect(redirect).toHaveBeenCalledWith(origin);
});

it.each(["https://evil.example", "//evil.example", "/\\evil.example"])("rejects external return destinations: %s", async (origin) => {
  await expect(createManualCourseEnrollmentAction(manualForm(origin))).rejects.toThrow("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith("/course-enrollments");
});

it("keeps the form open after a backend failure", async () => {
  jest.mocked(institutionalApiFetch).mockResolvedValue(new Response(JSON.stringify({ message: "Sin cupos" }), { status: 400 }));
  await expect(createManualCourseEnrollmentAction(manualForm("/course-enrollments?page=2"))).resolves.toEqual({ error: "Sin cupos" });
  expect(redirect).not.toHaveBeenCalled();
});

it("posts the manual enrollment and the specific authorized prerequisites atomically", async () => {
  jest.mocked(requireInstitutionalUser).mockResolvedValueOnce(user);
  await expect(createManualEnrollmentWithOverrideAction(manualForm("/course-enrollments"), ID, [ID], " Se autoriza ")).resolves.toEqual({});
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    `/api/v1/institutions/${ID}/course-enrollments/prerequisite-overrides`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        enrollment: { studentId: ID, courseId: ID, courseClassId: ID, assignments: [{ classScheduleId: ID, individualSlotId: null }] },
        decision: { requestId: ID, prerequisiteIds: [ID], reason: "Se autoriza" },
      }),
    }),
  );
  expect(redirect).not.toHaveBeenCalled();
});

it("rejects invalid prerequisite decisions and delegated actors", async () => {
  const form = manualForm("/course-enrollments");
  await expect(createManualEnrollmentWithOverrideAction(form, ID, [ID], " ")).resolves.toEqual({ error: INVALID_ACTION_ARGUMENTS });
  jest.mocked(requireInstitutionalUser).mockResolvedValueOnce({ ...user, delegated: true });
  await expect(createManualEnrollmentWithOverrideAction(form, ID, [ID], "Motivo")).resolves.toEqual({
    error: "No tenés permisos para autorizar la excepción.",
  });
  expect(institutionalApiFetch).not.toHaveBeenCalled();
});
