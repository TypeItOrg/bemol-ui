import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TeacherActivityOverview } from "@features/institutional-reports/components/teacher-activity-overview";
import type { TeacherActivityReport } from "@features/institutional-reports/types/teacher-activity-report.types";

const filters = {
  academicYearId: "44444444-4444-4444-8444-444444444444",
  trainingPathId: "55555555-5555-4555-8555-555555555555",
};

const report: TeacherActivityReport = {
  academicYear: 2026,
  teacherCount: 3,
  totalClasses: 3,
  teachers: [
    {
      teacherId: "11111111-1111-4111-8111-111111111111",
      teacherName: "Acosta, Ana",
      documentNumber: "20000001",
      classCount: 2,
      courseCount: 2,
      uniqueStudentCount: 3,
      trainingPathNames: ["CAV", "Profesorado"],
    },
    {
      teacherId: "22222222-2222-4222-8222-222222222222",
      teacherName: "Baez, Bruno",
      documentNumber: "20000002",
      classCount: 1,
      courseCount: 1,
      uniqueStudentCount: 2,
      trainingPathNames: ["Profesorado"],
    },
    {
      teacherId: "33333333-3333-4333-8333-333333333333",
      teacherName: "Cano, Carla",
      documentNumber: "20000000",
      classCount: 1,
      courseCount: 1,
      uniqueStudentCount: 0,
      trainingPathNames: ["Profesorado"],
    },
  ],
};

describe("TeacherActivityOverview", () => {
  it("lists teachers with unique student totals including zero-student teachers and detail links", async () => {
    const user = userEvent.setup();

    render(<TeacherActivityOverview report={report} filters={filters} />);

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText("Acosta, Ana")).toBeInTheDocument();
    expect(within(rows[0]).getByText("3")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Cano, Carla")).toBeInTheDocument();
    expect(within(rows[2]).getByText("0")).toBeInTheDocument();

    const detailLink = screen.getByRole("link", { name: "Ver detalle de Acosta, Ana" });

    expect(detailLink).toHaveAttribute(
      "href",
      `/reports?report=teachers&academicYearId=${filters.academicYearId}&trainingPathId=${filters.trainingPathId}&teacherId=11111111-1111-4111-8111-111111111111`,
    );

    await user.type(screen.getByRole("searchbox", { name: "Buscar docente, DNI o trayecto" }), "cano");

    expect(screen.getAllByRole("row").slice(1)).toHaveLength(1);
    expect(screen.getByText("Cano, Carla")).toBeInTheDocument();
  });

  it("renders an empty state when no teachers have classes for the selected filters", () => {
    render(<TeacherActivityOverview report={{ academicYear: 2026, teacherCount: 0, totalClasses: 0, teachers: [] }} filters={filters} />);

    expect(screen.getByText("Sin actividad docente registrada")).toBeInTheDocument();
  });
});
