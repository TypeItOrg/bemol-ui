import type { ReactElement } from "react";

import { ClipboardListIcon } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { parseHttpResponse } from "@common/utils/http-response-error.util";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { formatEnrollmentApplicationDate } from "@features/enrollment-applications/utils/enrollment-application-date.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { ApplicationReportFilters } from "@features/institutional-reports/components/application-report-filters";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { ApplicationReport } from "@features/institutional-reports/types/application-report.types";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import {
  APPLICATION_STATUS_LABELS,
  applicationReportFilters,
  applicationReportQuery,
} from "@features/institutional-reports/utils/application-report-query.util";

const unknown = "No informado";

const copy = {
  icon: <ClipboardListIcon className="size-5" aria-hidden="true" />,
  singular: "solicitud",
  plural: "solicitudes",
  emptyTitle: "No hay solicitudes para mostrar",
  emptyDescription: "Las solicitudes enviadas del ciclo lectivo van a aparecer acá.",
};

const columns = [
  "Apellido y nombre",
  "DNI",
  "Edad",
  "Sexo",
  "Nacionalidad",
  "Secundario completo",
  "Trayecto",
  "Nivel y espacio",
  "Turno preferido",
  "Autorización de imagen y voz",
  "Estado",
];

function answer(value: boolean | null): string {
  if (value === null) {
    return unknown;
  }

  return value ? "Sí" : "No";
}

function sex(value: "MALE" | "FEMALE" | null): string {
  if (value === null) {
    return unknown;
  }

  return value === "MALE" ? "Hombre" : "Mujer";
}

function dateLabel(value: string): string {
  return formatEnrollmentApplicationDate(`${value}T12:00:00Z`);
}

export async function ApplicationReportContent({
  institutionId,
  academicYear,
  searchParams,
}: ReportContentProps & {
  academicYear: Pick<AcademicYear, "id" | "year">;
}): Promise<ReactElement> {
  const filters = applicationReportFilters(academicYear.id, searchParams);

  const { page, size } = parsePaginationQuery(searchParams);

  const query = applicationReportQuery({ ...filters, page: String(page), size: String(size) });

  const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/applications?${query}`);

  const data = await parseHttpResponse<ApplicationReport>(response, "No se pudo cargar el reporte de inscripciones.");

  const exportHref = `/api/institutional/reports/applications/export?${applicationReportQuery({ ...filters, asOf: data.asOf })}`;

  return (
    <>
      <ReportFilters academicYear={academicYear} institutionId={institutionId} operation="REPORT_APPLICATIONS_READ">
        <ApplicationReportFilters
          institutionId={institutionId}
          {...filters}
          trainingPathName={filters.trainingPathId ? data.trainingPath : undefined}
          levelName={filters.levelId ? data.level : undefined}
        />
      </ReportFilters>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {data.startDate ? `Período ${dateLabel(data.startDate)} a ${dateLabel(data.endDate)}` : `Solicitudes hasta ${dateLabel(data.endDate)}`} ·
          Edad al {dateLabel(data.ageDate)}
        </p>
        <ReportExportMenu href={exportHref} institutionId={institutionId} />
      </div>
      <ReportTableFrame
        copy={copy}
        data={data.applications}
        hasSearch={Boolean(filters.trainingPathId || filters.levelId || filters.applicationStatus)}
      >
        <Table className="min-w-320">
          <TableHeader className="bg-muted">
            <TableRow className="h-11">
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.applications.items.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">
                  {row.lastName}, {row.firstName}
                </TableCell>
                <TableCell className="tabular-nums">{row.documentNumber}</TableCell>
                <TableCell>{row.age ?? unknown}</TableCell>
                <TableCell>{sex(row.recordedSex)}</TableCell>
                <TableCell>{row.nationality ?? unknown}</TableCell>
                <TableCell>{answer(row.secondaryCompleted)}</TableCell>
                <TableCell>{row.trainingPath}</TableCell>
                <TableCell className="min-w-64 whitespace-normal">
                  {row.associations.length ? (
                    <ul className="space-y-2">
                      {row.associations.map((entry) => (
                        <li key={entry.id}>
                          <span>
                            {entry.levelName ?? "Sin nivel"} · {entry.spaceName}
                          </span>
                          {entry.instrumentName ? <span> · {entry.instrumentName}</span> : null}
                          <span className="text-muted-foreground block text-xs">
                            {entry.planName} · v{entry.planVersion}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "Sin espacios asociados"
                  )}
                </TableCell>
                <TableCell>{row.preferredShift ?? unknown}</TableCell>
                <TableCell>{answer(row.mediaConsent)}</TableCell>
                <TableCell>{APPLICATION_STATUS_LABELS[row.status]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ReportTableFrame>
    </>
  );
}
