import { render, screen } from "@testing-library/react";

import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";

import ReportsPage from "@app/(institutional)/reports/page";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({
  requireInstitutionalUser: jest.fn(),
}));

jest.mock("@features/institutional-auth/components/institutional-access-denied", () => ({
  InstitutionalAccessDenied: ({ description }: { description: string }) => <div role="alert">{description}</div>,
}));

jest.mock("@features/institutional-reports/components/detailed-enrollment-section", () => ({
  DetailedEnrollmentSection: () => <div>Reporte de inscripciones cargado</div>,
}));

const mockedRequireUser = requireInstitutionalUser as jest.Mock;

describe("ReportsPage detailed enrollment authorization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("denies detailed enrollment report for U0 without permissions and for users without ENROLLMENT_APPLICATION_READ", async () => {
    mockedRequireUser.mockResolvedValue({
      institutionId: "33333333-3333-4333-8333-333333333333",
      permissions: [],
    });

    const u0Element = await ReportsPage({
      searchParams: Promise.resolve({ report: "enrollments" }),
    });

    const { rerender } = render(u0Element);

    expect(screen.getByRole("alert")).toHaveTextContent("No tenés permisos para consultar los reportes institucionales.");
    expect(screen.queryByText("Reporte de inscripciones cargado")).not.toBeInTheDocument();

    mockedRequireUser.mockResolvedValue({
      institutionId: "33333333-3333-4333-8333-333333333333",
      permissions: [INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ],
    });

    const withoutEnrollmentPerm = await ReportsPage({
      searchParams: Promise.resolve({ report: "enrollments" }),
    });

    rerender(withoutEnrollmentPerm);

    expect(screen.getByRole("alert")).toHaveTextContent("No tenés permisos para consultar el reporte detallado de inscripciones.");
    expect(screen.queryByText("Reporte de inscripciones cargado")).not.toBeInTheDocument();
  });
});
