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
import { ApplicationReportCard } from "@features/institutional-reports/components/application-report-card";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { StudentHistoryCard } from "@features/institutional-reports/components/student-history-card";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { CycleReportOperation } from "@features/institutional-reports/types/report-operation.types";
import { formatApprovedSpacePlan, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

const previewSize = 5;

export function InstitutionalAcademicDashboard({
  institutionId,
  academicYear,
  dashboard,
  operation,
  demographicsHref,
  applicationsHref,
  showStudentHistory,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  dashboard: InstitutionalAcademicReport;
  operation: CycleReportOperation;
  demographicsHref?: string;
  applicationsHref?: string;
  showStudentHistory?: boolean;
}): ReactElement {
  const { cycle, teachers, approvedSpaces, instruments, sections } = dashboard;

  const history = dashboard.history ?? [];

  const chartHistory = cycle && !history.some(({ year }) => year === cycle.year) ? [...history, cycle] : history;

  const hasEnrollments = cycle && cycle.active + cycle.completed + cycle.withdrawn > 0;

  const topInstruments = (instruments ?? []).slice(0, previewSize);

  const showInstruments = sections.includes("INSTRUMENTS");

  const showTeachers = sections.includes("TEACHERS");

  const showApprovals = sections.includes("APPROVALS");

  const columns =
    Number(showInstruments) +
    Number(showTeachers) +
    Number(showApprovals) +
    Number(Boolean(demographicsHref)) +
    Number(Boolean(showStudentHistory)) +
    Number(Boolean(applicationsHref));

  const summaries = [
    ...(cycle
      ? [
          { label: "Estudiantes inscriptos", value: cycle.students, icon: UsersIcon },
          { label: "Cursos con cursadas", value: cycle.courses, icon: BookOpenIcon },
        ]
      : []),
    ...(teachers ? [{ label: "Docentes con estudiantes", value: teachers.filter(({ count }) => count > 0).length, icon: GraduationCapIcon }] : []),
    ...(approvedSpaces
      ? [{ label: "Aprobaciones", value: approvedSpaces.reduce((total, { count }) => total + count, 0), icon: CircleCheckIcon }]
      : []),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReportFilters
        className="bg-background rounded-xl border-transparent p-5 shadow-xs sm:p-6"
        institutionId={institutionId}
        academicYear={academicYear}
        operation={operation}
      />

      {summaries.length > 0 ? (
        <section aria-label="Indicadores del ciclo" className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-3 sm:gap-4">
          {summaries.map((summary) => (
            <DashboardSummaryCard
              key={summary.label}
              {...summary}
              className="min-w-0 max-sm:gap-2 max-sm:p-3 max-sm:[&_[data-slot=card-action]]:hidden max-sm:[&_[data-slot=card-content]>p]:text-3xl max-sm:[&_[data-slot=card-title]]:text-sm"
            />
          ))}
        </section>
      ) : null}

      {columns > 0 ? (
        <div className="@container/academic-reports min-w-0">
          <div className={columns > 1 ? "grid min-w-0 gap-4 @xl/academic-reports:grid-cols-2" : "grid min-w-0 gap-4"}>
            {showInstruments ? (
              <AcademicReportCard
                title="Instrumentos"
                description="Estudiantes inscriptos en el ciclo"
                href={getReportHref({ academicYearId: instruments ? academicYear.id : undefined, report: "instruments" })}
              >
                <AcademicReportList
                  label="Instrumentos"
                  entries={topInstruments.map(({ instrumentId, instrumentName, instrumentIcon, totalStudents }) => ({
                    id: instrumentId,
                    name: instrumentName,
                    count: totalStudents,
                    icon: <InstrumentIconBadge icon={instrumentIcon} />,
                  }))}
                  empty={instruments ? "No hay instrumentos visibles en este ciclo." : "Este ciclo no está disponible en el reporte de instrumentos."}
                />
              </AcademicReportCard>
            ) : null}
            {showTeachers ? (
              <AcademicReportCard
                title="Docentes"
                description="Estudiantes en sus clases"
                href={getReportHref({ academicYearId: teachers ? academicYear.id : undefined, report: "teachers" })}
              >
                <AcademicReportList
                  label="Docentes"
                  entries={(teachers ?? []).slice(0, previewSize).map(({ id, firstName, lastName, count }) => ({
                    id,
                    name: `${firstName} ${lastName}`,
                    count,
                    icon: <PersonInitialsAvatar firstName={firstName} lastName={lastName} />,
                  }))}
                  empty={teachers ? "No hay docentes asignados en este ciclo." : "Este ciclo no está disponible en el reporte de docentes."}
                />
              </AcademicReportCard>
            ) : null}
            {showApprovals ? (
              <AcademicReportCard
                className={
                  columns === 3 && !demographicsHref && !showStudentHistory && !applicationsHref ? "@xl/academic-reports:col-span-2" : undefined
                }
                title="Resultados por espacio curricular"
                description="Aprobados, incluidos los promocionados, y regularizados"
                href={getReportHref({ academicYearId: approvedSpaces ? academicYear.id : undefined, report: "approvals" })}
              >
                <AcademicReportList
                  label="Resultados por espacio curricular"
                  entries={(approvedSpaces ?? []).slice(0, previewSize).map((space) => ({
                    id: space.id,
                    name: space.name,
                    detail:
                      space.regularizedCount > 0
                        ? `${formatApprovedSpacePlan(space)} · ${space.regularizedCount} regularizados`
                        : formatApprovedSpacePlan(space),
                    count: space.count,
                    icon: <DataTableIconBadge icon={BookOpenIcon} />,
                  }))}
                  empty={
                    approvedSpaces ? "No hay resultados registrados en este ciclo." : "Este ciclo no está disponible en el reporte de resultados."
                  }
                />
              </AcademicReportCard>
            ) : null}
            {demographicsHref ? (
              <AcademicReportCard
                title="Demografía"
                description="Distribución de la matrícula por edad, nivel y otros datos."
                href={demographicsHref}
              />
            ) : null}
            {showStudentHistory ? <StudentHistoryCard /> : null}
            {applicationsHref ? <ApplicationReportCard href={applicationsHref} /> : null}
          </div>
        </div>
      ) : null}

      {cycle ? (
        <div className="@container/academic-charts min-w-0">
          <div className="grid min-w-0 gap-4 @4xl/academic-charts:grid-cols-3">
            <AcademicReportCard
              className="@4xl/academic-charts:col-span-2"
              title="Matrícula por ciclo lectivo"
              description="Estudiantes inscriptos por ciclo en los últimos seis años."
            >
              {chartHistory.some((entry) => entry.students > 0) ? (
                <div className="pt-5">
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
      ) : null}
    </div>
  );
}
