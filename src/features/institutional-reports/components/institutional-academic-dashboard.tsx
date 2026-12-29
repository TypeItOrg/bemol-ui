import type { ReactElement } from "react";

import { BookOpenIcon, CircleCheckIcon, GraduationCapIcon, UsersIcon } from "lucide-react";

import { DashboardSummaryCard } from "@common/components/dashboard-summary-card";
import { DataTableIconBadge } from "@common/components/ui/data-table-icon-badge";
import { cn } from "@common/utils/cn.util";

import { InstrumentIconBadge } from "@features/academic/components/instrument-icon-badge";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { PersonInitialsAvatar } from "@features/guardian-workspace/components/person-initials-avatar";
import { AcademicCycleCards } from "@features/institutional-reports/components/academic-cycle-cards";
import { AcademicReportCard } from "@features/institutional-reports/components/academic-report-card";
import { AcademicReportList } from "@features/institutional-reports/components/academic-report-list";
import { ApplicationReportCard } from "@features/institutional-reports/components/application-report-card";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportLinkCard } from "@features/institutional-reports/components/report-link-card";
import { ReportLinkList } from "@features/institutional-reports/components/report-link-list";
import { ReportPreviewEmpty } from "@features/institutional-reports/components/report-preview-empty";
import { StudentHistoryCard } from "@features/institutional-reports/components/student-history-card";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import type { CycleReportOperation } from "@features/institutional-reports/types/cycle-report-operation.types";
import type { InstitutionalAcademicReport } from "@features/institutional-reports/types/institutional-academic-report.types";
import { formatApprovedSpacePlan, formatReportCount, getReportHref } from "@features/institutional-reports/utils/academic-report.util";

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

  const topInstruments = (instruments ?? []).slice(0, previewSize);

  const showInstruments = sections.includes("INSTRUMENTS");

  const showTeachers = sections.includes("TEACHERS");

  const showApprovals = sections.includes("APPROVALS");

  const previews = Number(showInstruments) + Number(showTeachers) + Number(showApprovals);

  const showLinks = Boolean(demographicsHref || showStudentHistory || applicationsHref);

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
        <section aria-label="Indicadores del ciclo" className="@container/academic-summaries min-w-0">
          <div
            className={cn(
              "grid gap-3 sm:gap-4",
              summaries.length === 4
                ? "@xs/academic-summaries:grid-cols-2 @3xl/academic-summaries:grid-cols-4"
                : "grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]",
            )}
          >
            {summaries.map((summary) => (
              <DashboardSummaryCard
                key={summary.label}
                {...summary}
                className="min-w-0 max-sm:gap-2 max-sm:p-3 max-sm:[&_[data-slot=card-action]]:hidden [&_[data-slot=card-action]]:@max-[10rem]/card-header:hidden max-sm:[&_[data-slot=card-content]>p]:text-3xl max-sm:[&_[data-slot=card-title]]:text-sm"
              />
            ))}
          </div>
        </section>
      ) : null}

      {previews > 0 ? (
        <div className="@container/academic-reports min-w-0">
          <div className={previews > 1 ? "grid min-w-0 gap-4 @7xl/academic-reports:grid-cols-2" : "grid min-w-0 gap-4"}>
            {showInstruments ? (
              <AcademicReportCard
                icon={REPORT_PAGES.instruments.icon}
                title="Instrumentos"
                description="Estudiantes inscriptos en el ciclo."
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
                  empty={
                    <ReportPreviewEmpty
                      report="instruments"
                      available={Boolean(instruments)}
                      title="Sin instrumentos"
                      description="No hay instrumentos visibles en este ciclo."
                    />
                  }
                />
              </AcademicReportCard>
            ) : null}
            {showTeachers ? (
              <AcademicReportCard
                icon={REPORT_PAGES.teachers.icon}
                title="Docentes"
                description="Estudiantes en sus clases."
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
                  empty={
                    <ReportPreviewEmpty
                      report="teachers"
                      available={Boolean(teachers)}
                      title="Sin docentes"
                      description="No hay docentes asignados en este ciclo."
                    />
                  }
                />
              </AcademicReportCard>
            ) : null}
            {showApprovals ? (
              <AcademicReportCard
                className={previews === 3 ? "@7xl/academic-reports:col-span-2" : undefined}
                icon={REPORT_PAGES.approvals.icon}
                title="Resultados por espacio curricular"
                description="Aprobados, incluidos los promocionados, y regularizados."
                href={getReportHref({ academicYearId: approvedSpaces ? academicYear.id : undefined, report: "approvals" })}
              >
                <AcademicReportList
                  label="Resultados por espacio curricular"
                  entries={(approvedSpaces ?? []).slice(0, previewSize).map((space) => ({
                    id: space.id,
                    name: space.name,
                    detail:
                      space.regularizedCount > 0
                        ? `${formatApprovedSpacePlan(space)} · ${formatReportCount(space.regularizedCount, "regularizado")}`
                        : formatApprovedSpacePlan(space),
                    count: space.count,
                    icon: <DataTableIconBadge icon={BookOpenIcon} />,
                  }))}
                  empty={
                    <ReportPreviewEmpty
                      report="approvals"
                      available={Boolean(approvedSpaces)}
                      title="Sin resultados"
                      description="No hay resultados registrados en este ciclo."
                    />
                  }
                />
              </AcademicReportCard>
            ) : null}
          </div>
        </div>
      ) : null}

      {showLinks ? (
        <ReportLinkList>
          {demographicsHref ? (
            <ReportLinkCard report="demographics" description="Matrícula por edad, sexo, nivel y nacionalidad." href={demographicsHref} />
          ) : null}
          {showStudentHistory ? <StudentHistoryCard /> : null}
          {applicationsHref ? <ApplicationReportCard href={applicationsHref} /> : null}
        </ReportLinkList>
      ) : null}

      {cycle ? <AcademicCycleCards cycle={cycle} history={dashboard.history ?? []} /> : null}
    </div>
  );
}
