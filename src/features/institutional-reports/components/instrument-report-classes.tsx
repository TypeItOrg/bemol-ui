"use client";

import type { ReactElement, ReactNode } from "react";

import { EllipsisVerticalIcon, GraduationCapIcon, PresentationIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { CourseEnrollmentSchedules } from "@features/course-enrollments/components/course-enrollment-schedules";
import { InstrumentReportVacancies } from "@features/institutional-reports/components/instrument-report-vacancies";
import { ReportSectionCard } from "@features/institutional-reports/components/report-section-card";
import { ReportSpaceCell } from "@features/institutional-reports/components/report-space-cell";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { InstrumentReportClass } from "@features/institutional-reports/types/instrument-report-class.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

export function InstrumentReportClasses({
  data,
  exportAction,
  showAvailability = true,
}: {
  data: PaginatedResponse<InstrumentReportClass>;
  showAvailability?: boolean;
  exportAction: ReactNode;
}): ReactElement {
  const { isPending, navigate } = useDataTableNavigation();

  return (
    <ReportSectionCard
      icon={PresentationIcon}
      title={showAvailability ? "Clases y disponibilidad" : "Clases asignadas"}
      description={showAvailability ? "Docentes, horarios y cupos vacantes de cada clase." : "Cursos, horarios y estudiantes de cada clase."}
      action={exportAction}
    >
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
        <Table stickyActions className={showAvailability ? "min-w-200" : "min-w-160"}>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="w-16">
                <span className="sr-only">Acciones</span>
              </TableHead>
              <TableHead>Curso</TableHead>
              <TableHead>Clase</TableHead>
              {showAvailability ? <TableHead>Docentes</TableHead> : null}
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
                    <DropdownMenuContent align="start" className="w-56 p-1.5">
                      <DropdownMenuItem
                        className="px-2.5 py-1.5"
                        onSelect={() =>
                          navigate({ classId: item.id, page: undefined, status: undefined, academicStatus: undefined }, { scroll: true })
                        }
                      >
                        Ver nómina
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
                <ReportSpaceCell name={item.academicSpaceName} plan={item} />
                <TableCell className="tabular-nums">{item.courseClassLabel.replace(/^Clase /i, "")}</TableCell>
                {showAvailability ? (
                  <TableCell className="max-w-52 whitespace-normal">{item.teachers.join(", ") || "Sin docentes asignados"}</TableCell>
                ) : null}
                <TableCell className="tabular-nums">{reportNumberFormatter.format(item.studentCount)}</TableCell>
                <TableCell>
                  <CourseEnrollmentSchedules
                    schedules={item.days.flatMap(({ dayOfWeek, schedules }) =>
                      schedules.map(({ startTime, endTime }) => ({ dayOfWeek, startTime, endTime, releasedAt: null })),
                    )}
                  />
                </TableCell>
                {showAvailability ? (
                  <TableCell>
                    <InstrumentReportVacancies days={item.days} />
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ReportTableFrame>
    </ReportSectionCard>
  );
}
