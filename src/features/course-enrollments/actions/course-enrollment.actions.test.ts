import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { INVALID_ACTION_ARGUMENTS } from "@common/utils/action-argument.util";

import {
  createManualCourseEnrollmentAction,
  rejectApplicationCourseAction,
  withdrawCourseEnrollmentAction,
  updateCourseAcademicStatusAction,
} from "@features/course-enrollments/actions/course-enrollment.actions";
import { rejectPlatformApplicationCourseAction } from "@features/course-enrollments/actions/platform-course-enrollment.actions";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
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

it("forwards prerequisiteExceptionReason when authorizing an exceptional manual enrollment", async () => {
  const data = manualForm("/course-enrollments");
  data.set("prerequisiteExceptionReason", "Autorización excepcional de dirección");

  await expect(createManualCourseEnrollmentAction(data)).rejects.toThrow("NEXT_REDIRECT");
  expect(institutionalApiFetch).toHaveBeenCalledWith(
    `/api/v1/institutions/${ID}/course-enrollments`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        studentId: ID,
        courseId: ID,
        courseClassId: ID,
        assignments: [{ classScheduleId: ID, individualSlotId: null }],
        prerequisiteExceptionReason: "Autorización excepcional de dirección",
      }),
    }),
  );
});
