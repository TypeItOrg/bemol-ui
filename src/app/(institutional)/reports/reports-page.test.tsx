import { render, screen } from "@testing-library/react";

import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";

import ReportsPage from "@app/(institutional)/reports/page";

jest.mock("@features/institutional-auth/services/get-institutional-user.service", () => ({
  requireInstitutionalUser: jest.fn(),
}));

jest.mock("@features/institutional-auth/components/institutional-access-denied", () => ({
  InstitutionalAccessDenied: ({ description }: { description: string }) => <div role="alert">{description}</div>,
}));

jest.mock("@features/institutional-reports/components/demographic-report-section", () => ({
  DemographicReportSection: () => <div>Demografía cargada</div>,
}));

const mockedRequireUser = requireInstitutionalUser as jest.Mock;

describe("ReportsPage demographic authorization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("denies demographic report access for a user without COURSE_ENROLLMENT_READ", async () => {
    mockedRequireUser.mockResolvedValue({
      institutionId: "33333333-3333-4333-8333-333333333333",
      permissions: [],
    });

    const element = await ReportsPage({
      searchParams: Promise.resolve({ report: "demographics" }),
    });

    render(element);

    expect(screen.getByRole("alert")).toHaveTextContent("No tenés permisos para consultar los reportes de cursadas.");
    expect(screen.queryByText("Demografía cargada")).not.toBeInTheDocument();
  });
});
