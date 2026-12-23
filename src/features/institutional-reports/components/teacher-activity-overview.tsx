"use client";

import { useMemo, useState, type ReactElement } from "react";

import Link from "next/link";

import { ChevronRightIcon, GraduationCapIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Input } from "@common/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { TeacherActivityFiltersValue } from "@features/institutional-reports/types/teacher-activity-filters.types";
import type { TeacherActivityReport } from "@features/institutional-reports/types/teacher-activity-report.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import { getTeacherActivityHref } from "@features/institutional-reports/utils/teacher-activity.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function TeacherActivityOverview({ report, filters }: { report: TeacherActivityReport; filters: TeacherActivityFiltersValue }): ReactElement {
  const [search, setSearch] = useState("");

  const normalizedSearch = normalizeSearch(search.trim());

  const visibleTeachers = useMemo(() => {
    if (!normalizedSearch) {
      return report.teachers;
    }

    return report.teachers.filter((teacher) => {
      const searchable = normalizeSearch(`${teacher.teacherName} ${teacher.documentNumber} ${teacher.trainingPathNames.join(" ")}`);

      return searchable.includes(normalizedSearch);
    });
  }, [report.teachers, normalizedSearch]);

  if (report.teachers.length === 0) {
    return (
      <DashboardEmptyState
        icon={GraduationCapIcon}
        title="Sin actividad docente registrada"
        description="No se encontraron docentes con clases asignadas para los filtros seleccionados."
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Docentes con clases</p>
            <p className="text-muted-foreground text-xs">Incluye docentes con clases sin estudiantes</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.teacherCount)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Clases asignadas</p>
            <p className="text-muted-foreground text-xs">Ciclo lectivo {report.academicYear}</p>
          </div>
          <strong className="text-foreground text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.totalClasses)}</strong>
        </div>
      </div>

      <Input
        type="search"
        aria-label="Buscar docente, DNI o trayecto"
        placeholder="Buscar docente, DNI o trayecto"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {visibleTeachers.length === 0 ? (
        <p className="text-muted-foreground border-t px-2 py-4 text-sm sm:px-3">No se encontraron docentes para la búsqueda.</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Docente</TableHead>
                <TableHead>Trayectos</TableHead>
                <TableHead className="text-right">Cursos</TableHead>
                <TableHead className="text-right">Clases</TableHead>
                <TableHead className="text-right">Estudiantes únicos</TableHead>
                <TableHead className="text-right">Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTeachers.map((teacher) => (
                <TableRow key={teacher.teacherId}>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium">{teacher.teacherName}</p>
                    <p className="text-muted-foreground text-xs tabular-nums">DNI {teacher.documentNumber}</p>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <div className="flex flex-wrap gap-1.5">
                      {teacher.trainingPathNames.map((pathName) => (
                        <Badge key={pathName} variant="outline">
                          {pathName}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{reportNumberFormatter.format(teacher.courseCount)}</TableCell>
                  <TableCell className="text-right tabular-nums">{reportNumberFormatter.format(teacher.classCount)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{reportNumberFormatter.format(teacher.uniqueStudentCount)}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link
                        aria-label={`Ver detalle de ${teacher.teacherName}`}
                        href={getTeacherActivityHref(filters, teacher.teacherId)}
                        prefetch={false}
                      >
                        Ver detalle
                        <ChevronRightIcon aria-hidden="true" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
