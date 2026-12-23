import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SpaceAcademicResultsOverview } from "@features/institutional-reports/components/space-academic-results-overview";
import type { SpaceAcademicResultsReport } from "@features/institutional-reports/types/space-academic-results-report.types";

const filters = {
  academicYearId: "44444444-4444-4444-8444-444444444444",
  trainingPathId: "55555555-5555-4555-8555-555555555555",
  studyPlanId: "66666666-6666-4666-8666-666666666666",
};

const homonymousReport: SpaceAcademicResultsReport = {
  approvedTotal: 3,
  regularizedTotal: 1,
  availableLevels: [
    { id: "77777777-7777-4777-8777-777777777771", name: "Nivel 1", displayOrder: 1 },
    { id: "77777777-7777-4777-8777-777777777772", name: "Nivel 2", displayOrder: 2 },
  ],
  spaces: [
    {
      studyPlanSpaceId: "11111111-1111-4111-8111-111111111111",
      academicSpaceName: "Espacio X",
      trainingPathId: filters.trainingPathId,
      trainingPathName: "T1",
      studyPlanId: filters.studyPlanId,
      studyPlanName: "Plan P1",
      studyPlanVersion: 1,
      academicLevelId: "77777777-7777-4777-8777-777777777771",
      academicLevelName: "Nivel 1",
      approvedCount: 2,
      regularizedCount: 1,
    },
    {
      studyPlanSpaceId: "22222222-2222-4222-8222-222222222222",
      academicSpaceName: "Espacio X",
      trainingPathId: filters.trainingPathId,
      trainingPathName: "T1",
      studyPlanId: filters.studyPlanId,
      studyPlanName: "Plan P1",
      studyPlanVersion: 1,
      academicLevelId: "77777777-7777-4777-8777-777777777772",
      academicLevelName: "Nivel 2",
      approvedCount: 1,
      regularizedCount: 0,
    },
  ],
};

describe("SpaceAcademicResultsOverview", () => {
  it("distinguishes homonymous spaces across levels and preserves active filters in detail links", async () => {
    const user = userEvent.setup();

    render(<SpaceAcademicResultsOverview report={homonymousReport} filters={filters} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Espacio X")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Nivel 1")).toBeInTheDocument();
    expect(within(rows[0]).getByText("2")).toBeInTheDocument();
    expect(within(rows[0]).getByText("1")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Nivel 2")).toBeInTheDocument();

    const detailLink = screen.getByRole("link", { name: "Ver detalle de Espacio X (Nivel 1, T1)" });

    expect(detailLink).toHaveAttribute(
      "href",
      `/reports?report=approvals&academicYearId=${filters.academicYearId}&trainingPathId=${filters.trainingPathId}&studyPlanId=${filters.studyPlanId}&studyPlanSpaceId=11111111-1111-4111-8111-111111111111`,
    );

    await user.click(screen.getByRole("radio", { name: "Regularizados" }));

    expect(screen.getAllByRole("row").slice(1)).toHaveLength(1);
    expect(screen.getByText("Nivel 1")).toBeInTheDocument();
  });

  it("reports absence of approvals without showing stale rows from a previous query", async () => {
    const user = userEvent.setup();

    const { rerender } = render(<SpaceAcademicResultsOverview report={homonymousReport} filters={filters} />);

    expect(screen.getByText("Nivel 2")).toBeInTheDocument();

    const onlyRegularizedReport: SpaceAcademicResultsReport = {
      approvedTotal: 0,
      regularizedTotal: 1,
      availableLevels: [],
      spaces: [
        {
          studyPlanSpaceId: "33333333-3333-4333-8333-333333333333",
          academicSpaceName: "Espacio Y",
          trainingPathId: "88888888-8888-4888-8888-888888888888",
          trainingPathName: "T3",
          studyPlanId: "99999999-9999-4999-8999-999999999999",
          studyPlanName: "Plan P3",
          studyPlanVersion: 1,
          academicLevelId: null,
          academicLevelName: null,
          approvedCount: 0,
          regularizedCount: 1,
        },
      ],
    };

    rerender(<SpaceAcademicResultsOverview report={onlyRegularizedReport} filters={{}} />);

    expect(screen.queryByText("Espacio X")).not.toBeInTheDocument();
    expect(screen.getByText("Sin aprobaciones para los filtros seleccionados")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Aprobados" }));

    expect(screen.getByText("No se encontraron aprobaciones")).toBeInTheDocument();
    expect(screen.getByText("No se encontraron aprobaciones para los filtros seleccionados.")).toBeInTheDocument();

    rerender(<SpaceAcademicResultsOverview report={{ approvedTotal: 0, regularizedTotal: 0, availableLevels: [], spaces: [] }} filters={{}} />);

    expect(screen.queryByText("Espacio Y")).not.toBeInTheDocument();
    expect(screen.getByText("No se encontraron resultados académicos")).toBeInTheDocument();
  });
});
