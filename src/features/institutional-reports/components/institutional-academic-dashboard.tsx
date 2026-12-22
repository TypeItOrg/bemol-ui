import type { ReactElement, ReactNode } from "react";

import {
  BookOpenIcon,
  CalendarRangeIcon,
  ChartPieIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  GraduationCapIcon,
  Music2Icon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { DashboardSummaryCard } from "@common/components/dashboard-summary-card";
import { NavigationCard } from "@common/components/navigation/navigation-card";
import { SectionHeader } from "@common/components/section-header";
import { Card, CardContent, CardHeader } from "@common/components/ui/card";
import { cn } from "@common/utils/cn.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicCycleHistoryChart, AcademicEnrollmentStatusChart } from "@features/institutional-reports/components/academic-cycle-charts";
import { AcademicReportRanking } from "@features/institutional-reports/components/academic-report-ranking";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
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

  const topInstruments = [...instruments]
    .sort((a, b) => b.totalStudents - a.totalStudents || a.instrumentName.localeCompare(b.instrumentName, "es-AR"))
    .slice(0, previewSize)
    .map(({ instrumentId, instrumentName, totalStudents }) => ({ id: instrumentId, name: instrumentName, count: totalStudents }));

  const summaries = [
    { label: "Estudiantes inscriptos", value: cycle.students, icon: UsersIcon },
    { label: "Cursos con cursadas", value: cycle.courses, icon: BookOpenIcon },
    { label: "Docentes con estudiantes", value: teachers.length, icon: GraduationCapIcon },
    { label: "Aprobaciones", value: cycle.approvals, icon: CircleCheckIcon },
  ];

  const reports = [
    {
      view: "instruments",
      title: "Por instrumento",
      description: "Estudiantes inscriptos en cada instrumento.",
      icon: Music2Icon,
      entries: topInstruments,
      empty: "Sin cursos con instrumento",
    },
    {
      view: "teachers",
      title: "Por docente",
      description: "Estudiantes en las clases de cada docente.",
      icon: GraduationCapIcon,
      entries: teachers.slice(0, previewSize),
      empty: "Sin estudiantes por docente",
    },
    {
      view: "approvals",
      title: "Espacios curriculares aprobados",
      description: "Cursadas aprobadas por espacio.",
      icon: CircleCheckIcon,
      entries: approvedSpaces.slice(0, previewSize),
      empty: "Sin aprobaciones",
    },
    ...(canReadEnrollmentReport
      ? [
          {
            view: "enrollments",
            title: "Inscripciones detalladas",
            description: "Postulantes, datos demográficos, secundaria, turno y espacios.",
            icon: ClipboardListIcon,
            entries: [],
            empty: "Consultá el detalle filtrado por ciclo, trayecto, nivel y estado.",
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card className="bg-background p-4 shadow-xs ring-0 sm:p-6">
        <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} />
      </Card>

      <section aria-label="Indicadores del ciclo" className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {summaries.map((summary) => (
          <DashboardSummaryCard
            key={summary.label}
            {...summary}
            className="min-w-0 max-sm:gap-2 max-sm:p-3 max-sm:[&_[data-slot=card-action]]:hidden max-sm:[&_[data-slot=card-content]>p]:text-3xl max-sm:[&_[data-slot=card-title]]:text-sm"
          />
        ))}
      </section>

      <Card aria-labelledby="academic-reports-title" className="bg-background min-w-0 p-5 shadow-xs ring-0 sm:p-6" role="region">
        <CardHeader className="p-0">
          <SectionHeader
            icon={ClipboardListIcon}
            title="Reportes académicos"
            titleId="academic-reports-title"
            description="Consultá los resultados del ciclo lectivo y abrí cada reporte para ver el detalle."
            descriptionBreakpoint="sm"
          />
        </CardHeader>
        <CardContent className="bg-muted/50 @container/academic-reports rounded-lg p-4 sm:p-5">
          <ul className="grid min-w-0 gap-4 @3xl/academic-reports:grid-cols-2">
            {reports.map(({ view, title, description, icon, entries, empty }) => (
              <li
                key={view}
                className="min-w-0 @3xl/academic-reports:row-span-2 @3xl/academic-reports:grid @3xl/academic-reports:grid-rows-subgrid @3xl/academic-reports:last:col-span-2"
              >
                <NavigationCard
                  className="hover:bg-background hover:border-border h-full border-transparent @3xl/academic-reports:row-span-2 @3xl/academic-reports:grid @3xl/academic-reports:grid-rows-subgrid"
                  description={description}
                  href={`/reports?${new URLSearchParams({ academicYearId: academicYear.id, report: view })}`}
                  icon={icon}
                  prefetch={false}
                  title={title}
                >
                  {entries.length > 0 ? <AcademicReportRanking entries={entries} /> : <p className="text-muted-foreground text-sm">{empty}</p>}
                </NavigationCard>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="@container/academic-charts min-w-0">
        <div className="grid min-w-0 gap-4 @4xl/academic-charts:grid-cols-3">
          <ReportCard
            className="@4xl/academic-charts:col-span-2"
            title="Matrícula por ciclo lectivo"
            description="Estudiantes inscriptos por ciclo en los últimos seis años."
            icon={CalendarRangeIcon}
          >
            {history.some((entry) => entry.students > 0) ? (
              <AcademicCycleHistoryChart history={history} />
            ) : (
              <DashboardEmptyState
                icon={CalendarRangeIcon}
                title="Sin matrícula registrada"
                description="El gráfico se completa al registrar cursadas."
              />
            )}
          </ReportCard>
          <ReportCard title="Situación de cursadas" description="En curso, finalizadas y bajas en el ciclo seleccionado." icon={ChartPieIcon}>
            {hasEnrollments ? (
              <AcademicEnrollmentStatusChart cycle={cycle} />
            ) : (
              <DashboardEmptyState icon={ChartPieIcon} title="Sin cursadas" description="No hay cursadas registradas para este ciclo." />
            )}
          </ReportCard>
        </div>
      </div>
    </div>
  );
}

function ReportCard({
  title,
  description,
  icon,
  className,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <Card className={cn("bg-background min-w-0 p-5 shadow-xs ring-0 sm:p-6", className)}>
      <CardHeader className="p-0">
        <SectionHeader icon={icon} title={title} description={description} descriptionBreakpoint="sm" />
      </CardHeader>
      <CardContent className="bg-muted/50 min-w-0 flex-1 rounded-lg p-4 sm:p-5">{children}</CardContent>
    </Card>
  );
}
