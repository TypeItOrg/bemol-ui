import { render, screen } from "@testing-library/react";

import { SpaceAcademicResultsDetail } from "@features/institutional-reports/components/space-academic-results-detail";
import type { SpaceAcademicResultDetail } from "@features/institutional-reports/types/space-academic-result-detail.types";

const filters = {
  academicYearId: "44444444-4444-4444-8444-444444444444",
  trainingPathId: "55555555-5555-4555-8555-555555555555",
  studyPlanId: "66666666-6666-4666-8666-666666666666",
};

const detail: SpaceAcademicResultDetail = {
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
  students: [
    {
      studentId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      studentName: "Alvarez, Ana",
      documentNumber: "40111222",
      fileNumber: "LEG-101",
      academicStatus: "PASSED",
      academicYear: 2026,
      resolvedAt: "2026-11-10T12:00:00Z",
    },
    {
      studentId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
      studentName: "Benitez, Bruno",
      documentNumber: "40111223",
      fileNumber: "LEG-102",
      academicStatus: "PROMOTED",
      academicYear: 2026,
      resolvedAt: "2026-11-15T12:00:00Z",
    },
  ],
};

describe("SpaceAcademicResultsDetail", () => {
  it("lists unique approved students with passed and promoted statuses and disambiguating metadata", () => {
    render(<SpaceAcademicResultsDetail detail={detail} filters={filters} category="APPROVED" academicYearLabel="2026" />);

    expect(screen.getByRole("heading", { name: "Espacio X" })).toBeInTheDocument();
    expect(screen.getByText("T1 · Plan P1 (v1) · Nivel 1 · Ciclo 2026")).toBeInTheDocument();
    expect(screen.getByText("Alvarez, Ana")).toBeInTheDocument();
    expect(screen.getByText("Aprobado")).toBeInTheDocument();
    expect(screen.getByText("Benitez, Bruno")).toBeInTheDocument();
    expect(screen.getByText("Promocionado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al resumen" })).toHaveAttribute(
      "href",
      `/reports?report=approvals&academicYearId=${filters.academicYearId}&trainingPathId=${filters.trainingPathId}&studyPlanId=${filters.studyPlanId}`,
    );
  });

  it("shows an explicit empty state when no approvals exist in the space", () => {
    render(
      <SpaceAcademicResultsDetail
        detail={{ ...detail, approvedCount: 0, students: [] }}
        filters={filters}
        category="APPROVED"
        academicYearLabel="2026"
      />,
    );

    expect(screen.getByText("No se encontraron aprobaciones")).toBeInTheDocument();
    expect(screen.getByText("No se encontraron aprobaciones para este espacio con los filtros seleccionados.")).toBeInTheDocument();
  });
});
