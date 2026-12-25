import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";

import { InstrumentReportClasses, InstrumentReportRosterHeading } from "@features/institutional-reports/components/instrument-report-classes";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";

jest.mock("@common/components/ui/data-table-navigation", () => ({ useDataTableNavigation: jest.fn() }));

const group: InstrumentReportClass = {
  id: "group",
  courseId: "group-course",
  academicSpaceName: "Guitarra grupal",
  courseClassLabel: "Clase 1",
  studyPlanName: "Plan de Música",
  studyPlanVersion: 1,
  trainingPathName: "Profesorado",
  format: "GRUPAL",
  teachers: ["Ana Vega", "Bruno Paz"],
  studentCount: 3,
  availability: "AVAILABLE",
  days: [
    {
      dayOfWeek: "MONDAY",
      capacity: 5,
      occupied: 3,
      remaining: 2,
      schedules: [
        { id: "early", startTime: "09:00:00", endTime: "10:00:00", slots: [] },
        { id: "late", startTime: "10:00:00", endTime: "11:00:00", slots: [] },
      ],
    },
    { dayOfWeek: "TUESDAY", capacity: null, occupied: 0, remaining: null, schedules: [] },
  ],
};

const individual: InstrumentReportClass = {
  ...group,
  id: "individual",
  courseId: "individual-course",
  academicSpaceName: "Guitarra individual",
  format: "INDIVIDUAL",
  studentCount: 1,
  availability: "FULL",
  days: [
    {
      dayOfWeek: "MONDAY",
      capacity: 1,
      occupied: 1,
      remaining: 0,
      schedules: [
        {
          id: "range",
          startTime: "09:00",
          endTime: "10:00",
          slots: [
            { id: "used", startTime: "09:00", endTime: "09:30", occupied: true, available: false },
            { id: "free", startTime: "09:30", endTime: "10:00", occupied: false, available: false },
          ],
        },
      ],
    },
  ],
};

function renderClasses() {
  const navigate = jest.fn();
  jest.mocked(useDataTableNavigation).mockReturnValue({ navigate, isPending: false });
  render(
    <>
      <InstrumentReportClasses data={{ items: [group, individual], page: 0, size: 10, totalItems: 2, totalPages: 1 }} />
      <InstrumentReportRosterHeading selectedClassLabel="Guitarra grupal · Clase 1" />
    </>,
  );

  return navigate;
}

describe("InstrumentReportClasses", () => {
  it("shows the shared group capacity once and omits slots blocked by the daily limit", () => {
    renderClasses();

    const groupRow = screen.getByRole("row", { name: /Guitarra grupal/ });
    expect(within(groupRow).getByText("Ana Vega, Bruno Paz")).toBeInTheDocument();
    expect(within(groupRow).getByText("5 cupos · 3 ocupados · 2 restantes")).toBeInTheDocument();
    expect(within(groupRow).getByText(/Cupo indefinido/)).toBeInTheDocument();
    expect(within(groupRow).queryByLabelText("Franjas vacantes")).not.toBeInTheDocument();

    const individualRow = screen.getByRole("row", { name: /Guitarra individual/ });
    expect(within(individualRow).getByText("1 cupos · 1 ocupados · 0 restantes")).toBeInTheDocument();
    expect(within(individualRow).queryByText("09:30–10:00")).not.toBeInTheDocument();
  });

  it("updates only the roster class and page when opening or clearing a class", async () => {
    const user = userEvent.setup();
    const navigate = renderClasses();

    await user.click(screen.getByRole("button", { name: "Abrir acciones de Guitarra individual · Clase 1" }));
    await user.click(screen.getByRole("menuitem", { name: "Ver nómina" }));
    expect(navigate).toHaveBeenLastCalledWith({ classId: "individual", page: undefined });

    await user.click(screen.getByRole("button", { name: "Ver todas las clases" }));
    expect(navigate).toHaveBeenLastCalledWith({ classId: undefined, page: undefined });
  });
});
