import type { ReactElement } from "react";

import Link from "next/link";

import { CalendarClockIcon, Music2Icon, UsersIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Card, CardContent, CardHeader } from "@common/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { COURSE_ENROLLMENT_STATUS } from "@features/course-enrollments/types/course-enrollment-status.types";
import { getCourseEnrollmentSituationLabel } from "@features/course-enrollments/utils/course-enrollment-situation.util";
import { InstrumentAvailabilityFilters } from "@features/institutional-reports/components/instrument-availability-filters";
import type { InstrumentAvailabilityDetail } from "@features/institutional-reports/types/instrument-availability-detail.types";
import type { InstrumentAvailabilityFiltersValue } from "@features/institutional-reports/types/instrument-availability-filters.types";
import {
  formatCapacitySummary,
  formatInstrumentSlotTime,
  getInstrumentAvailabilityHref,
} from "@features/institutional-reports/utils/instrument-availability.util";
import { reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function InstrumentAvailabilityDetailView({
  institutionId,
  academicYear,
  filters,
  trainingPathLabel,
  detail,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  filters: InstrumentAvailabilityFiltersValue;
  trainingPathLabel?: string;
  detail: InstrumentAvailabilityDetail;
}): ReactElement {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div>
        <Button asChild variant="outline" size="lg">
          <Link href={getInstrumentAvailabilityHref(filters)}>Volver al resumen</Link>
        </Button>
      </div>

      <SectionHeader
        icon={Music2Icon}
        title={detail.instrumentName}
        description={`Ciclo lectivo ${detail.academicYear} · Disponibilidad de horarios, cupos y estudiantes`}
        descriptionBreakpoint="sm"
      />

      <InstrumentAvailabilityFilters
        institutionId={institutionId}
        academicYear={academicYear}
        trainingPathId={filters.trainingPathId}
        trainingPathLabel={trainingPathLabel}
        instrumentFilterId={filters.instrumentId}
        detailInstrumentId={detail.instrumentId}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Estudiantes únicos</p>
            <p className="text-muted-foreground text-xs">Inscripciones efectivas</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(detail.uniqueStudentCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <p className="text-muted-foreground text-sm">Clases activas</p>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(detail.classCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Cupos</p>
            <p className="text-muted-foreground text-xs">
              {formatCapacitySummary(detail.totalCapacity, detail.occupiedCapacity, detail.remainingCapacity)}
            </p>
          </div>
        </div>
      </div>

      {detail.classes.length === 0 ? (
        <DashboardEmptyState
          icon={Music2Icon}
          title="Sin estudiantes ni clases asignadas"
          description="No se registran clases ni estudiantes efectivos para este instrumento con los filtros seleccionados."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {detail.classes.map((item) => {
            const subtitleParts = [item.trainingPathName, `${item.studyPlanName} (v${item.studyPlanVersion})`];

            if (item.academicLevelName) {
              subtitleParts.push(item.academicLevelName);
            }

            return (
              <Card key={item.courseClassId} className="bg-background shadow-xs">
                <CardHeader className="flex flex-col gap-2 pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold">
                        {item.academicSpaceName} · {item.classLabel}
                      </h3>
                      <p className="text-muted-foreground text-sm">{subtitleParts.join(" · ")}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {item.teacherNames.length > 0 ? `Docentes: ${item.teacherNames.join("; ")}` : "Sin docentes asignados"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">
                        <UsersIcon aria-hidden="true" />
                        {reportNumberFormatter.format(item.studentCount)} {item.studentCount === 1 ? "estudiante" : "estudiantes"}
                      </Badge>
                      <Badge variant="outline">{formatCapacitySummary(item.totalCapacity, item.occupiedCapacity, item.remainingCapacity)}</Badge>
                    </div>
                  </div>

                  {item.slots.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.slots.map((slot) => {
                        let statusLabel = "Vacante";

                        if (slot.studentName) {
                          statusLabel = `Ocupado · ${slot.studentName}`;
                        } else if (item.format === "GRUPAL" && slot.capacity !== null) {
                          statusLabel = slot.occupied
                            ? `Completo (${slot.occupiedCount}/${slot.capacity})`
                            : `${slot.occupiedCount}/${slot.capacity} ocupados`;
                        } else if (slot.occupied) {
                          statusLabel = "Ocupado";
                        }

                        return (
                          <Badge key={`${slot.dayOfWeek}-${slot.startTime}-${slot.endTime}`} variant={slot.occupied ? "secondary" : "success"}>
                            <CalendarClockIcon aria-hidden="true" />
                            {formatInstrumentSlotTime(slot)} · {statusLabel}
                          </Badge>
                        );
                      })}
                    </div>
                  ) : null}
                </CardHeader>

                <CardContent className="pt-0">
                  {item.students.length === 0 ? (
                    <p className="text-muted-foreground rounded-md border border-dashed px-3 py-4 text-sm">
                      Sin estudiantes inscriptos en esta clase.
                    </p>
                  ) : (
                    <div className="rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Estudiante</TableHead>
                            <TableHead>DNI</TableHead>
                            <TableHead>Legajo</TableHead>
                            <TableHead>Situación</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {item.students.map((student) => (
                            <TableRow key={student.enrollmentId}>
                              <TableCell className="font-medium whitespace-normal">{student.studentName}</TableCell>
                              <TableCell className="tabular-nums">{student.documentNumber}</TableCell>
                              <TableCell className="tabular-nums">{student.fileNumber ?? "—"}</TableCell>
                              <TableCell>
                                <Badge variant={student.status === COURSE_ENROLLMENT_STATUS.ENROLLED ? "success" : "secondary"}>
                                  {getCourseEnrollmentSituationLabel(student.status, student.academicStatus)}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
