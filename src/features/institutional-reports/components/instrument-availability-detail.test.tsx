import { render, screen } from "@testing-library/react";

import { InstrumentAvailabilityDetailView } from "@features/institutional-reports/components/instrument-availability-detail";
import type { InstrumentAvailabilityDetail } from "@features/institutional-reports/types/instrument-availability-detail.types";

jest.mock("@features/institutional-reports/components/instrument-availability-filters", () => ({
  InstrumentAvailabilityFilters: () => null,
}));

const academicYear = { id: "44444444-4444-4444-8444-444444444444", year: 2026 };

const filters = {
  academicYearId: academicYear.id,
  trainingPathId: "55555555-5555-4555-8555-555555555555",
};

const pianoDetail: InstrumentAvailabilityDetail = {
  instrumentId: "11111111-1111-4111-8111-111111111111",
  instrumentName: "Piano",
  academicYear: 2026,
  classCount: 1,
  courseCount: 1,
  uniqueStudentCount: 2,
  totalCapacity: 3,
  occupiedCapacity: 2,
  remainingCapacity: 1,
  classes: [
    {
      courseClassId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      courseId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
      classLabel: "Clase 1",
      academicSpaceName: "Instrumento I",
      format: "INDIVIDUAL",
      trainingPathId: filters.trainingPathId,
      trainingPathName: "Profesorado",
      studyPlanName: "Plan Profesorado",
      studyPlanVersion: 1,
      academicLevelName: "Nivel 1",
      teacherNames: ["Acosta, Ana"],
      totalCapacity: 3,
      occupiedCapacity: 2,
      remainingCapacity: 1,
      slots: [
        {
          dayOfWeek: "MONDAY",
          startTime: "14:00:00",
          endTime: "15:00:00",
          occupied: true,
          occupiedCount: 1,
          capacity: 1,
          remainingCapacity: 0,
          studentName: "Alvarez, Ana",
        },
        {
          dayOfWeek: "MONDAY",
          startTime: "15:00:00",
          endTime: "16:00:00",
          occupied: false,
          occupiedCount: 0,
          capacity: 1,
          remainingCapacity: 1,
          studentName: null,
        },
      ],
      studentCount: 2,
      students: [
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
          studentName: "Alvarez, Ana",
          documentNumber: "30000001",
          fileNumber: "LEG-1",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc2",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd2",
          studentName: "Benitez, Bruno",
          documentNumber: "30000002",
          fileNumber: "LEG-2",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
      ],
    },
  ],
};

describe("InstrumentAvailabilityDetailView", () => {
  it("shows teachers, occupied and vacant slots, capacities and students", () => {
    render(
      <InstrumentAvailabilityDetailView
        institutionId="33333333-3333-4333-8333-333333333333"
        academicYear={academicYear}
        filters={filters}
        detail={pianoDetail}
      />,
    );

    expect(screen.getByRole("heading", { name: "Piano" })).toBeInTheDocument();
    expect(screen.getByText("Docentes: Acosta, Ana")).toBeInTheDocument();
    expect(screen.getByText("Lunes 14:00 - 15:00 · Ocupado · Alvarez, Ana")).toBeInTheDocument();
    expect(screen.getByText("Lunes 15:00 - 16:00 · Vacante")).toBeInTheDocument();
    expect(screen.getByText("Alvarez, Ana")).toBeInTheDocument();
    expect(screen.getByText("Benitez, Bruno")).toBeInTheDocument();
  });

  it("shows empty state for an instrument without students or classes", () => {
    render(
      <InstrumentAvailabilityDetailView
        institutionId="33333333-3333-4333-8333-333333333333"
        academicYear={academicYear}
        filters={filters}
        detail={{
          instrumentId: "33333333-3333-4333-8333-333333333333",
          instrumentName: "Flauta",
          academicYear: 2026,
          classCount: 0,
          courseCount: 0,
          uniqueStudentCount: 0,
          totalCapacity: null,
          occupiedCapacity: 0,
          remainingCapacity: null,
          classes: [],
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Flauta" })).toBeInTheDocument();
    expect(screen.getByText("Sin estudiantes ni clases asignadas")).toBeInTheDocument();
  });
});
