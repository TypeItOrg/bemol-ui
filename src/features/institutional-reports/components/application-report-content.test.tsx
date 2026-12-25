import type { ReactNode } from "react";

import { render, screen, within } from "@testing-library/react";

import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { ApplicationReportContent } from "@features/institutional-reports/components/application-report-content";
import type { ApplicationReport } from "@features/institutional-reports/types/application-report.types";

jest.mock("@features/institutional-auth/services/institutional-api-fetch.service", () => ({ institutionalApiFetch: jest.fn() }));
jest.mock("@features/institutional-reports/components/report-filters", () => ({ ReportFilters: () => null }));
jest.mock("@features/institutional-reports/components/report-export-menu", () => ({
  ReportExportMenu: ({ href }: { href: string }) => <a href={href}>Exportar</a>,
}));
jest.mock("@features/institutional-reports/components/report-table-frame", () => ({
  ReportTableFrame: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

it("renders each application once, with all course associations and separate answers for No and No informado", async () => {
  const row = {
    id: "a",
    firstName: "Ana",
    lastName: "López",
    documentNumber: "00123456",
    age: 18,
    recordedSex: "FEMALE",
    nationality: "Argentina",
    secondaryCompleted: false,
    trainingPath: "Profesorado",
    preferredShift: "Tarde",
    mediaConsent: false,
    status: "SUBMITTED",
    associations: [
      { id: "first", spaceName: "Piano", levelName: "Inicial", planName: "Profesorado", planVersion: 1, instrumentName: null },
      { id: "second", spaceName: "Armonía", levelName: "Avanzado", planName: "Profesorado", planVersion: 1, instrumentName: null },
    ],
  } satisfies ApplicationReport["applications"]["items"][number];
  const data: ApplicationReport = {
    year: 2026,
    asOf: "2026-06-10T15:00:00Z",
    ageDate: "2026-06-10",
    startDate: "2026-01-01",
    endDate: "2026-06-10",
    trainingPath: "Profesorado",
    level: "Todos",
    applications: { items: [row, { ...row, id: "b", mediaConsent: null, associations: [] }], page: 0, size: 10, totalItems: 2, totalPages: 1 },
  };
  jest.mocked(institutionalApiFetch).mockResolvedValue(Response.json(data));

  render(
    await ApplicationReportContent({
      institutionId: id,
      academicYear: { id, year: 2026 },
      searchParams: { trainingPathId: id, applicationStatus: "SUBMITTED" },
    }),
  );

  const [, first, second] = screen.getAllByRole("row");
  expect(first).toHaveTextContent("Inicial · Piano");
  expect(first).toHaveTextContent("Avanzado · Armonía");
  expect(within(first).getAllByText("No", { exact: true })).toHaveLength(2);
  expect(within(second).getByText("No informado")).toBeInTheDocument();
  expect(within(second).getByText("Sin espacios asociados")).toBeInTheDocument();
  expect(screen.getAllByText("00123456")).toHaveLength(2);
  const exportQuery = new URL(screen.getByRole("link", { name: "Exportar" }).getAttribute("href") ?? "", "http://localhost").searchParams;
  expect(Object.fromEntries(exportQuery)).toEqual({ academicYearId: id, trainingPathId: id, applicationStatus: "SUBMITTED", asOf: data.asOf });
});
