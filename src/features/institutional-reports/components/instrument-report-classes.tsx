"use client";

import type { ReactElement, ReactNode } from "react";

import { EllipsisVerticalIcon, GraduationCapIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { CourseEnrollmentSchedules } from "@features/course-enrollments/components/course-enrollment-schedules";
import { InstrumentReportVacancies } from "@features/institutional-reports/components/instrument-report-vacancies";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const rosterId = "nomina-instrumento";

export function InstrumentReportClasses({
  data,
  selectedClassId,
  exportAction,
  showAvailability = true,
}: {
  data: PaginatedResponse<InstrumentReportClass>;
  showAvailability?: boolean;
  selectedClassId?: string;
  exportAction?: ReactNode;
}): ReactElement {
  const { isPending, navigate } = useDataTableNavigation();

  function selectClass(id: string): void {
    navigate({ classId: id, page: undefined });

    document.getElementById(rosterId)?.scrollIntoView?.({ block: "start" });
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="clases-instrumento">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="clases-instrumento" className="text-lg font-semibold">
          {showAvailability ? "Clases y disponibilidad" : "Clases asignadas"}
        </h2>
        {exportAction}
      </div>
      <ReportTableFrame
        copy={{
          icon: <GraduationCapIcon className="size-5" aria-hidden="true" />,
          singular: "clase",
          plural: "clases",
          emptyTitle: "Sin clases configuradas",
          emptyDescription: showAvailability
            ? "Los cursos de este instrumento todavía no tienen clases en el ciclo seleccionado."
            : "Este docente no tiene clases para los filtros seleccionados.",
        }}
        data={data}
        hasSearch={false}
        pageName="classPage"
        sizeName="classSize"
      >
        <Table stickyActions className={showAvailability ? "min-w-224" : "min-w-192"}>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="w-16">
                <span className="sr-only">Acciones</span>
              </TableHead>
              <TableHead>Curso</TableHead>
              <TableHead>Clase</TableHead>
              <TableHead>Docentes</TableHead>
              <TableHead>Estudiantes</TableHead>
              <TableHead>Horarios</TableHead>
              {showAvailability ? <TableHead>Cupos vacantes</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="w-16">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Abrir acciones de ${item.academicSpaceName} · ${item.courseClassLabel}`}
                        disabled={isPending}
                      >
                        <EllipsisVerticalIcon aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem aria-controls={rosterId} disabled={selectedClassId === item.id} onSelect={() => selectClass(item.id)}>
                        Ver nómina
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <div className="font-medium">{item.academicSpaceName}</div>
                  <div className="text-muted-foreground text-xs">{formatStudyPlanLabel(item)}</div>
                </TableCell>
                <TableCell className="tabular-nums">{item.courseClassLabel.replace(/^Clase /i, "")}</TableCell>
                <TableCell className="max-w-52 whitespace-normal">{item.teachers.join(", ") || "Sin docentes asignados"}</TableCell>
                <TableCell className="tabular-nums">{reportNumberFormatter.format(item.studentCount)}</TableCell>
                <TableCell>
                  <CourseEnrollmentSchedules
                    schedules={item.days.flatMap(({ dayOfWeek, schedules }) =>
                      schedules.map(({ startTime, endTime }) => ({ dayOfWeek, startTime, endTime, releasedAt: null })),
                    )}
                  />
                </TableCell>
                {showAvailability ? (
                  <TableCell className="min-w-52 whitespace-normal">
                    <InstrumentReportVacancies days={item.days} />
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ReportTableFrame>
    </section>
  );
}

export function InstrumentReportRosterHeading({
  selectedClassLabel,
  exportAction,
}: {
  selectedClassLabel: string | null;
  exportAction?: ReactNode;
}): ReactElement {
  const { isPending, navigate } = useDataTableNavigation();

  return (
    <div id={rosterId} className="flex scroll-mt-20 flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">Nómina{selectedClassLabel ? ` · ${selectedClassLabel}` : null}</h2>
      <div className="flex flex-wrap items-center gap-2">
        {selectedClassLabel ? (
          <Button type="button" disabled={isPending} onClick={() => navigate({ classId: undefined, page: undefined })}>
            Ver todas las clases
          </Button>
        ) : null}
        {exportAction}
      </div>
    </div>
  );
}
