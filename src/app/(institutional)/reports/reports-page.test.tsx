import { render, screen } from "@testing-library/react";

import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";

import ReportsPage from "@app/(institutional)/reports/page";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({
  requireInstitutionalUser: jest.fn(),
}));

jest.mock("@features/institutional-auth/components/institutional-access-denied", () => ({
  InstitutionalAccessDenied: ({ description }: { description: string }) => <div role="alert">{description}</div>,
}));

jest.mock("@features/institutional-reports/components/teacher-activity-section", () => ({
  TeacherActivitySection: () => <div>Actividad docente cargada</div>,
}));

const mockedRequireUser = requireInstitutionalUser as jest.Mock;

describe("ReportsPage teacher activity authorization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("denies teacher summary and detail views for a user without COURSE_ENROLLMENT_READ", async () => {
    mockedRequireUser.mockResolvedValue({
      institutionId: "33333333-3333-4333-8333-333333333333",
      permissions: [],
    });

    const summaryElement = await ReportsPage({
      searchParams: Promise.resolve({ report: "teachers" }),
    });

    const { rerender } = render(summaryElement);

    expect(screen.getByRole("alert")).toHaveTextContent("No tenés permisos para consultar los reportes de cursadas.");
    expect(screen.queryByText("Actividad docente cargada")).not.toBeInTheDocument();

    const detailElement = await ReportsPage({
      searchParams: Promise.resolve({
        report: "teachers",
        teacherId: "11111111-1111-4111-8111-111111111111",
      }),
    });

    rerender(detailElement);

    expect(screen.getByRole("alert")).toHaveTextContent("No tenés permisos para consultar los reportes de cursadas.");
    expect(screen.queryByText("Actividad docente cargada")).not.toBeInTheDocument();
  });
});
