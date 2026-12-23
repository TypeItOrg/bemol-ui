import type { ReactElement } from "react";

import { BookOpenIcon, CalendarRangeIcon, ChartPieIcon, CircleCheckIcon, GraduationCapIcon, UsersIcon } from "lucide-react";

import { DashboardSummaryCard } from "@common/components/dashboard-summary-card";
import { DataTableIconBadge } from "@common/components/ui/data-table-icon-badge";

import { InstrumentIconBadge } from "@features/academic/components/instrument-icon-badge";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { PersonInitialsAvatar } from "@features/guardian-workspace/components/person-initials-avatar";
import { AcademicCycleHistoryChart, AcademicEnrollmentStatusChart } from "@features/institutional-reports/components/academic-cycle-charts";
import { AcademicReportCard } from "@features/institutional-reports/components/academic-report-card";
import { AcademicReportList } from "@features/institutional-reports/components/academic-report-list";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import { formatApprovedSpacePlan, getReportHref, rankInstruments } from "@features/institutional-reports/utils/academic-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

const previewSize = 5;

export function InstitutionalAcademicDashboard({
  institutionId,
  academicYear,
  dashboard,
  instruments,
  canReadEnrollmentReport = false,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  dashboard: InstitutionalAcademicReport;
  instruments: InstrumentEnrollmentCount[];
  canReadEnrollmentReport?: boolean;
}): ReactElement {
  const { cycle, teachers, approvedSpaces } = dashboard;

  const history = dashboard.history.some((entry) => entry.year === cycle.year) ? dashboard.history : [...dashboard.history, cycle];

  const hasEnrollments = cycle.active + cycle.completed + cycle.withdrawn > 0;

  const topInstruments = rankInstruments(instruments).slice(0, previewSize);

  const summaries = [
    { label: "Estudiantes inscriptos", value: cycle.students, icon: UsersIcon },
    { label: "Cursos con cursadas", value: cycle.courses, icon: BookOpenIcon },
    { label: "Docentes con estudiantes", value: teachers.filter(({ count }) => count > 0).length, icon: GraduationCapIcon },
    { label: "Aprobaciones", value: cycle.approvals, icon: CircleCheckIcon },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReportFilters
        className="bg-background rounded-xl border-transparent p-5 shadow-xs sm:p-6"
        institutionId={institutionId}
        academicYear={academicYear}
      />

      <section aria-label="Indicadores del ciclo" className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {summaries.map((summary) => (
          <DashboardSummaryCard
            key={summary.label}
            {...summary}
            className="min-w-0 max-sm:gap-2 max-sm:p-3 max-sm:[&_[data-slot=card-action]]:hidden max-sm:[&_[data-slot=card-content]>p]:text-3xl max-sm:[&_[data-slot=card-title]]:text-sm"
          />
        ))}
      </section>

      <div className="@container/academic-reports min-w-0">
        <div className="grid min-w-0 gap-4 @xl/academic-reports:grid-cols-2">
          <AcademicReportCard
            title="Instrumentos"
            description="Estudiantes inscriptos en el ciclo"
            href={getReportHref({ academicYearId: academicYear.id, report: "instruments" })}
          >
            <AcademicReportList
              label="Instrumentos"
              entries={topInstruments.map(({ instrumentId, instrumentName, instrumentIcon, totalStudents }) => ({
                id: instrumentId,
                name: instrumentName,
                count: totalStudents,
                icon: <InstrumentIconBadge icon={instrumentIcon} />,
              }))}
              empty="No hay cursos con instrumento en este ciclo."
            />
          </AcademicReportCard>
          <AcademicReportCard
            title="Docentes"
            description="Estudiantes en sus clases"
            href={getReportHref({ academicYearId: academicYear.id, report: "teachers" })}
          >
            <AcademicReportList
              label="Docentes"
              entries={teachers.slice(0, previewSize).map(({ id, firstName, lastName, count }) => ({
                id,
                name: `${firstName} ${lastName}`,
                count,
                icon: <PersonInitialsAvatar firstName={firstName} lastName={lastName} />,
              }))}
              empty="No hay docentes asignados en este ciclo."
            />
          </AcademicReportCard>
          <AcademicReportCard
            className={canReadEnrollmentReport ? undefined : "@xl/academic-reports:col-span-2"}
            title="Espacios aprobados"
            description="Estudiantes aprobados o promocionados"
            href={getReportHref({ academicYearId: academicYear.id, report: "approvals" })}
          >
            <AcademicReportList
              label="Espacios aprobados"
              entries={approvedSpaces.slice(0, previewSize).map((space) => ({
                id: space.id,
                name: space.name,
                detail: formatApprovedSpacePlan(space),
                count: space.count,
                icon: <DataTableIconBadge icon={BookOpenIcon} />,
              }))}
              empty="No hay estudiantes aprobados en este ciclo."
            />
          </AcademicReportCard>
          {canReadEnrollmentReport ? (
            <AcademicReportCard
              title="Inscripciones detalladas"
              description="Postulantes, datos demográficos, secundaria, turno y espacios"
              href={`/reports?${new URLSearchParams({ academicYearId: academicYear.id, report: "enrollments" })}`}
            >
              <p className="text-muted-foreground pt-4 text-sm">Consultá el detalle filtrado por ciclo, trayecto, nivel y estado.</p>
            </AcademicReportCard>
          ) : null}
        </div>
      </div>

      <div className="@container/academic-charts min-w-0">
        <div className="grid min-w-0 gap-4 @4xl/academic-charts:grid-cols-3">
          <AcademicReportCard
            className="@4xl/academic-charts:col-span-2"
            title="Matrícula por ciclo lectivo"
            description="Estudiantes inscriptos por ciclo en los últimos seis años."
          >
            {history.some((entry) => entry.students > 0) ? (
              <div className="pt-5">
                <AcademicCycleHistoryChart history={history} />
              </div>
            ) : (
              <DashboardEmptyState
                icon={CalendarRangeIcon}
                title="Sin matrícula registrada"
                description="El gráfico se completa al registrar cursadas."
              />
            )}
          </AcademicReportCard>
          <AcademicReportCard title="Situación de cursadas" description="En curso, finalizadas y bajas en el ciclo seleccionado.">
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
    </div>
  );
}
