import type { ReactElement } from "react";

import { CalendarRangeIcon, ChartPieIcon } from "lucide-react";

import { AcademicCycleHistoryChart, AcademicEnrollmentStatusChart } from "@features/institutional-reports/components/academic-cycle-charts";
import { AcademicReportCard } from "@features/institutional-reports/components/academic-report-card";
import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function AcademicCycleCards({ cycle, history }: { cycle: AcademicCycleActivity; history: AcademicCycleActivity[] }): ReactElement {
  const chartHistory = history.some(({ year }) => year === cycle.year) ? history : [...history, cycle];

  const hasEnrollments = cycle.active + cycle.completed + cycle.withdrawn > 0;

  return (
    <div className="@container/academic-charts min-w-0">
      <div className="grid min-w-0 gap-4 @4xl/academic-charts:grid-cols-3">
        <AcademicReportCard
          className="@4xl/academic-charts:col-span-2"
          icon={CalendarRangeIcon}
          title="Matrícula por ciclo lectivo"
          description="Estudiantes inscriptos por ciclo en los últimos seis años."
        >
          {chartHistory.some((entry) => entry.students > 0) ? (
            <div className="relative mt-5 min-h-64 flex-1">
              <AcademicCycleHistoryChart history={chartHistory} />
            </div>
          ) : (
            <DashboardEmptyState
              icon={CalendarRangeIcon}
              title="Sin matrícula registrada"
              description="El gráfico se completa al registrar cursadas."
            />
          )}
        </AcademicReportCard>
        <AcademicReportCard icon={ChartPieIcon} title="Situación de cursadas" description="En curso, finalizadas y bajas.">
          {hasEnrollments ? (
            <div className="pt-5">
              <AcademicEnrollmentStatusChart cycle={cycle} />
            </div>
          ) : (
            <DashboardEmptyState icon={ChartPieIcon} title="Sin cursadas" description="No hay cursadas registradas para este ciclo." />
          )}
        </AcademicReportCard>
      </div>
    </div>
  );
}
