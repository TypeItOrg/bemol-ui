import { render, screen, within } from "@testing-library/react";

import { DetailedEnrollmentOverview } from "@features/institutional-reports/components/detailed-enrollment-overview";
import type { DetailedEnrollmentReport } from "@features/institutional-reports/types/detailed-enrollment-report.types";

const populatedReport: DetailedEnrollmentReport = {
  reportDate: "2026-05-15",
  academicYear: 2026,
  totalApplications: 2,
  availableLevels: [{ id: "77777777-7777-4777-8777-777777777771", name: "Nivel 1", displayOrder: 1 }],
  applications: [
    {
      applicationId: "11111111-1111-4111-8111-111111111111",
      status: "APPROVED",
      academicYear: 2026,
      applicantFullName: "Alvarez, Ana",
      documentNumber: "40000001",
      age: 20,
      sex: "FEMALE",
      sexLabel: "Femenino",
      nationality: "Argentina",
      secondaryEducationStatus: "Secundario completo",
      trainingPathId: "55555555-5555-4555-8555-555555555551",
      trainingPathName: "Profesorado",
      levelNames: ["Nivel 1"],
      shift: "Mañana",
      allowsPhotoAndVoiceDiffusion: true,
      photoAndVoiceAuthorization: "Autoriza",
      spaces: [
        {
          courseId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          academicSpaceName: "Armonía",
          academicLevelName: "Nivel 1",
          instrumentName: null,
          courseStatus: "ENROLLED",
        },
        {
          courseId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          academicSpaceName: "Instrumento I",
          academicLevelName: "Nivel 1",
          instrumentName: "Piano",
          courseStatus: "ENROLLED",
        },
      ],
    },
    {
      applicationId: "22222222-2222-4222-8222-222222222222",
      status: "APPROVED",
      academicYear: 2026,
      applicantFullName: "Benitez, Bruno",
      documentNumber: "40000002",
      age: 19,
      sex: null,
      sexLabel: "No informado",
      nationality: "Argentina",
      secondaryEducationStatus: "Secundario en curso",
      trainingPathId: "55555555-5555-4555-8555-555555555551",
      trainingPathName: "Profesorado",
      levelNames: ["Nivel 1"],
      shift: "No informado",
      allowsPhotoAndVoiceDiffusion: false,
      photoAndVoiceAuthorization: "No autoriza",
      spaces: [
        {
          courseId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          academicSpaceName: "Audioperceptiva",
          academicLevelName: "Nivel 1",
          instrumentName: null,
          courseStatus: "ENROLLED",
        },
      ],
    },
  ],
};

describe("DetailedEnrollmentOverview", () => {
  it("shows all required fields, exact ages, missing fields as No informado and multiple spaces in one row", () => {
    render(<DetailedEnrollmentOverview report={populatedReport} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Alvarez, Ana")).toBeInTheDocument();
    expect(within(rows[0]).getByText("20 años")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Femenino")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Secundario completo")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Mañana")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Autoriza")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Armonía")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Instrumento I (Piano)")).toBeInTheDocument();

    expect(within(rows[1]).getByText("Benitez, Bruno")).toBeInTheDocument();
    expect(within(rows[1]).getByText("19 años")).toBeInTheDocument();
    expect(within(rows[1]).getAllByText("No informado")).toHaveLength(2);
    expect(within(rows[1]).getByText("No autoriza")).toBeInTheDocument();
  });

  it("shows an empty state without keeping stale results from a previous query", () => {
    const { rerender } = render(<DetailedEnrollmentOverview report={populatedReport} />);

    expect(screen.getByText("Alvarez, Ana")).toBeInTheDocument();

    rerender(
      <DetailedEnrollmentOverview
        report={{ reportDate: "2026-05-15", academicYear: 2026, totalApplications: 0, availableLevels: [], applications: [] }}
      />,
    );

    expect(screen.queryByText("Alvarez, Ana")).not.toBeInTheDocument();
    expect(screen.getByText("No se encontraron inscripciones")).toBeInTheDocument();
    expect(screen.getByText("No hay resultados para los filtros elegidos.")).toBeInTheDocument();
  });
});
