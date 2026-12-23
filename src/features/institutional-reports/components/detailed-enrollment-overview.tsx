"use client";

import { useMemo, useState, type ReactElement } from "react";

import { ClipboardListIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Input } from "@common/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { DetailedEnrollmentReport } from "@features/institutional-reports/types/detailed-enrollment-report.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import {
  DETAILED_ENROLLMENT_NOT_INFORMED,
  DETAILED_ENROLLMENT_STATUS_LABELS,
  formatDetailedEnrollmentAge,
  formatDetailedEnrollmentLevels,
  getDetailedEnrollmentStatusVariant,
} from "@features/institutional-reports/utils/detailed-enrollment-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function DetailedEnrollmentOverview({ report }: { report: DetailedEnrollmentReport }): ReactElement {
  const [search, setSearch] = useState("");

  const normalizedSearch = normalizeSearch(search.trim());

  const visibleApplications = useMemo(() => {
    if (!normalizedSearch) {
      return report.applications;
    }

    return report.applications.filter((item) => {
      const spaceNames = item.spaces.map((space) => space.academicSpaceName).join(" ");

      const searchable = normalizeSearch(
        `${item.applicantFullName} ${item.documentNumber} ${item.nationality} ${item.trainingPathName} ${item.levelNames.join(" ")} ${spaceNames}`,
      );

      return searchable.includes(normalizedSearch);
    });
  }, [report.applications, normalizedSearch]);

  if (report.applications.length === 0) {
    return (
      <DashboardEmptyState
        icon={ClipboardListIcon}
        title="No se encontraron inscripciones"
        description="No hay resultados para los filtros elegidos."
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Inscripciones</p>
            <p className="text-muted-foreground text-xs">Una fila por solicitud (sin duplicar por espacios)</p>
          </div>
          <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(report.totalApplications)}</strong>
        </div>
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-sm">Fecha del reporte</p>
            <p className="text-muted-foreground text-xs">Referencia para el cálculo de edades</p>
          </div>
          <strong className="text-foreground text-lg font-semibold tabular-nums">{report.reportDate}</strong>
        </div>
      </div>

      <Input
        type="search"
        aria-label="Buscar por postulante, DNI, nacionalidad, trayecto o espacio"
        placeholder="Buscar por postulante, DNI, nacionalidad, trayecto o espacio"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {visibleApplications.length === 0 ? (
        <p className="text-muted-foreground border-t px-2 py-4 text-sm sm:px-3">No se encontraron inscripciones para la búsqueda.</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Postulante</TableHead>
                <TableHead>DNI</TableHead>
                <TableHead>Edad</TableHead>
                <TableHead>Sexo</TableHead>
                <TableHead>Nacionalidad</TableHead>
                <TableHead>Secundaria</TableHead>
                <TableHead>Trayecto y nivel</TableHead>
                <TableHead>Espacios asociados</TableHead>
                <TableHead>Turno</TableHead>
                <TableHead>Foto y voz</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleApplications.map((item) => (
                <TableRow key={item.applicationId}>
                  <TableCell className="font-medium whitespace-normal">{item.applicantFullName}</TableCell>
                  <TableCell className="tabular-nums">{item.documentNumber}</TableCell>
                  <TableCell className="tabular-nums">{formatDetailedEnrollmentAge(item.age)}</TableCell>
                  <TableCell>{item.sexLabel}</TableCell>
                  <TableCell className="whitespace-normal">{item.nationality}</TableCell>
                  <TableCell className="whitespace-normal">{item.secondaryEducationStatus}</TableCell>
                  <TableCell className="whitespace-normal">
                    <p className="text-sm font-medium">{item.trainingPathName}</p>
                    <p className="text-muted-foreground text-xs">{formatDetailedEnrollmentLevels(item.levelNames)}</p>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {item.spaces.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {item.spaces.map((space) => (
                          <Badge key={space.courseId} variant="outline">
                            {space.instrumentName ? `${space.academicSpaceName} (${space.instrumentName})` : space.academicSpaceName}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">{DETAILED_ENROLLMENT_NOT_INFORMED}</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-normal">{item.shift}</TableCell>
                  <TableCell>{item.photoAndVoiceAuthorization}</TableCell>
                  <TableCell>
                    <Badge variant={getDetailedEnrollmentStatusVariant(item.status)}>{DETAILED_ENROLLMENT_STATUS_LABELS[item.status]}</Badge>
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
