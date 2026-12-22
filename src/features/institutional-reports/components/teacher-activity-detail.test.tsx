import { render, screen } from "@testing-library/react";

import { TeacherActivityDetailView } from "@features/institutional-reports/components/teacher-activity-detail";
import type { TeacherActivityDetail } from "@features/institutional-reports/types/teacher-activity-detail.types";

jest.mock("@features/institutional-reports/components/teacher-activity-filters", () => ({
  TeacherActivityFilters: () => null,
}));

const academicYear = { id: "44444444-4444-4444-8444-444444444444", year: 2026 };

const filters = { academicYearId: academicYear.id };

const d1Detail: TeacherActivityDetail = {
  teacherId: "11111111-1111-4111-8111-111111111111",
  teacherName: "Acosta, Ana",
  documentNumber: "20000001",
  academicYear: 2026,
  classCount: 2,
  courseCount: 2,
  uniqueStudentCount: 3,
  classes: [
    {
      courseClassId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      courseId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
      classLabel: "Clase 1",
      academicSpaceName: "Armonía",
      trainingPathId: "55555555-5555-4555-8555-555555555551",
      trainingPathName: "Profesorado",
      studyPlanName: "Plan Profesorado",
      studyPlanVersion: 1,
      academicLevelName: "Nivel 1",
      instrumentName: null,
      academicYear: 2026,
      sharedTeacherNames: ["Baez, Bruno"],
      schedules: [{ dayOfWeek: "MONDAY", startTime: "14:00:00", endTime: "16:00:00" }],
      studentCount: 2,
      students: [
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
          studentName: "Echeverria, Elena",
          documentNumber: "30000001",
          fileNumber: "LEG-1",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc2",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd2",
          studentName: "Farias, Facundo",
          documentNumber: "30000002",
          fileNumber: "LEG-2",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
      ],
    },
    {
      courseClassId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
      courseId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
      classLabel: "Clase 1",
      academicSpaceName: "Audioperceptiva",
      trainingPathId: "55555555-5555-4555-8555-555555555552",
      trainingPathName: "CAV",
      studyPlanName: "Plan CAV",
      studyPlanVersion: 1,
      academicLevelName: "Nivel 1",
      instrumentName: null,
      academicYear: 2026,
      sharedTeacherNames: [],
      schedules: [{ dayOfWeek: "WEDNESDAY", startTime: "18:00:00", endTime: "20:00:00" }],
      studentCount: 2,
      students: [
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc3",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
          studentName: "Echeverria, Elena",
          documentNumber: "30000001",
          fileNumber: "LEG-1",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
        {
          enrollmentId: "cccccccc-cccc-4ccc-8ccc-ccccccccccc4",
          studentId: "dddddddd-dddd-4ddd-8ddd-ddddddddddd3",
          studentName: "Gomez, Gala",
          documentNumber: "30000003",
          fileNumber: "LEG-3",
          status: "ENROLLED",
          academicStatus: "IN_PROGRESS",
        },
      ],
    },
  ],
};

describe("TeacherActivityDetailView", () => {
  it("shows unique student total, schedules, shared teachers and per-class students", () => {
    render(
      <TeacherActivityDetailView
        institutionId="33333333-3333-4333-8333-333333333333"
        academicYear={academicYear}
        filters={filters}
        detail={d1Detail}
      />,
    );

    expect(screen.getByRole("heading", { name: "Acosta, Ana" })).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Armonía · Clase 1")).toBeInTheDocument();
    expect(screen.getByText("Clase compartida con: Baez, Bruno")).toBeInTheDocument();
    expect(screen.getByText("Lunes 14:00 - 16:00")).toBeInTheDocument();
    expect(screen.getByText("Miércoles 18:00 - 20:00")).toBeInTheDocument();
    expect(screen.getAllByText("Echeverria, Elena")).toHaveLength(2);
    expect(screen.getByText("Farias, Facundo")).toBeInTheDocument();
    expect(screen.getByText("Gomez, Gala")).toBeInTheDocument();
  });

  it("shows zero total and empty message for a teacher with a class without students", () => {
    const d0Detail: TeacherActivityDetail = {
      teacherId: "33333333-3333-4333-8333-333333333333",
      teacherName: "Cano, Carla",
      documentNumber: "20000000",
      academicYear: 2026,
      classCount: 1,
      courseCount: 1,
      uniqueStudentCount: 0,
      classes: [
        {
          ...d1Detail.classes[0],
          courseClassId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa9",
          academicSpaceName: "Coro",
          sharedTeacherNames: [],
          studentCount: 0,
          students: [],
        },
      ],
    };

    render(
      <TeacherActivityDetailView
        institutionId="33333333-3333-4333-8333-333333333333"
        academicYear={academicYear}
        filters={filters}
        detail={d0Detail}
      />,
    );

    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("0 estudiantes")).toBeInTheDocument();
    expect(screen.getByText("Sin estudiantes inscriptos en esta clase.")).toBeInTheDocument();
  });
});
