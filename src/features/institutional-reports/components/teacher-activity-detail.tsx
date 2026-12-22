import type { ReactElement } from "react";

import Link from "next/link";

import { CalendarClockIcon, GraduationCapIcon, UsersIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Card, CardContent, CardHeader } from "@common/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { COURSE_ENROLLMENT_STATUS } from "@features/course-enrollments/types/course-enrollment-status.types";
import { getCourseEnrollmentSituationLabel } from "@features/course-enrollments/utils/course-enrollment-situation.util";
import { TeacherActivityFilters } from "@features/institutional-reports/components/teacher-activity-filters";
import type { TeacherActivityDetail } from "@features/institutional-reports/types/teacher-activity-detail.types";
import type { TeacherActivityFiltersValue } from "@features/institutional-reports/types/teacher-activity-filters.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";
import { formatTeacherSchedule, getTeacherActivityHref } from "@features/institutional-reports/utils/teacher-activity.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function TeacherActivityDetailView({
  institutionId,
  academicYear,
  filters,
  trainingPathLabel,
  detail,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  filters: TeacherActivityFiltersValue;
  trainingPathLabel?: string;
  detail: TeacherActivityDetail;
}): ReactElement {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div>
        <Button asChild variant="outline" size="lg">
          <Link href={getTeacherActivityHref(filters)}>Volver al resumen</Link>
        </Button>
      </div>

      <SectionHeader
        icon={GraduationCapIcon}
        title={detail.teacherName}
        description={`DNI ${detail.documentNumber} · Ciclo lectivo ${detail.academicYear}`}
        descriptionBreakpoint="sm"
      />

      <TeacherActivityFilters
        institutionId={institutionId}
        academicYear={academicYear}
        trainingPathId={filters.trainingPathId}
        trainingPathLabel={trainingPathLabel}
        teacherId={detail.teacherId}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Estudiantes únicos</p>
            <p className="text-muted-foreground text-xs">Sin duplicados entre clases</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(detail.uniqueStudentCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <p className="text-muted-foreground text-sm">Clases asignadas</p>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(detail.classCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <p className="text-muted-foreground text-sm">Cursos</p>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(detail.courseCount)}</strong>
        </div>
      </div>

      {detail.classes.length === 0 ? (
        <DashboardEmptyState
          icon={GraduationCapIcon}
          title="Sin clases asignadas"
          description="El docente no tiene clases registradas para el ciclo y trayecto seleccionados."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {detail.classes.map((item) => {
            const subtitleParts = [item.trainingPathName, `${item.studyPlanName} (v${item.studyPlanVersion})`];

            if (item.academicLevelName) {
              subtitleParts.push(item.academicLevelName);
            }

            if (item.instrumentName) {
              subtitleParts.push(item.instrumentName);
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
                    </div>
                    <Badge variant="secondary">
                      <UsersIcon aria-hidden="true" />
                      {reportNumberFormatter.format(item.studentCount)} {item.studentCount === 1 ? "estudiante" : "estudiantes"}
                    </Badge>
                  </div>

                  {item.sharedTeacherNames.length > 0 ? (
                    <p className="text-muted-foreground text-xs">Clase compartida con: {item.sharedTeacherNames.join("; ")}</p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.schedules.length > 0 ? (
                      item.schedules.map((schedule) => (
                        <Badge key={`${schedule.dayOfWeek}-${schedule.startTime}-${schedule.endTime}`} variant="outline">
                          <CalendarClockIcon aria-hidden="true" />
                          {formatTeacherSchedule(schedule)}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-xs">Sin horarios configurados</span>
                    )}
                  </div>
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
