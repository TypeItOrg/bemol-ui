import type { ReactElement } from "react";

import { ClipboardListIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { parseHttpResponse } from "@common/utils/http-response-error.util";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { ENROLLMENT_APPLICATION_STATUS_CLASSNAMES } from "@features/enrollment-applications/constants/enrollment-application.constants";
import { formatEnrollmentApplicationDate } from "@features/enrollment-applications/utils/enrollment-application-date.util";
import { getEnrollmentApplicationStatusLabel } from "@features/enrollment-applications/utils/enrollment-application-status.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { ApplicationReportFilters } from "@features/institutional-reports/components/application-report-filters";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import type { ApplicationReport } from "@features/institutional-reports/types/application-report.types";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { keepPlanYear } from "@features/institutional-reports/utils/academic-report.util";
import { applicationReportFilters, applicationReportQuery } from "@features/institutional-reports/utils/application-report-query.util";

type Application = ApplicationReport["applications"]["items"][number];
type Association = Application["associations"][number];

const unknown = "No informado";

const copy = {
  icon: <ClipboardListIcon className="size-5" aria-hidden="true" />,
  singular: "solicitud",
  plural: "solicitudes",
  emptyTitle: "No hay solicitudes para mostrar",
  emptyDescription: "Las solicitudes enviadas del ciclo lectivo van a aparecer acá.",
};

const columns = [
  "Postulante",
  "Edad",
  "Sexo",
  "Nacionalidad",
  "Secundario completo",
  "Espacios curriculares",
  "Turno preferido",
  "Imagen y voz",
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

function groupByPlan({ associations, trainingPath }: Application): [string, Association[]][] {
  const groups = new Map<string, Association[]>();

  for (const entry of associations) {
    const plan = formatStudyPlanLabel({ name: entry.planName, versionNumber: entry.planVersion, trainingPathName: trainingPath });

    groups.set(plan, [...(groups.get(plan) ?? []), entry]);
  }

  return [...groups];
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
      <ReportFilters
        academicYear={academicYear}
        institutionId={institutionId}
        operation="REPORT_APPLICATIONS_READ"
        className="grid @lg/page-shell:grid-cols-2 @4xl/page-shell:grid-cols-4"
      >
        <ApplicationReportFilters
          institutionId={institutionId}
          {...filters}
          trainingPathName={filters.trainingPathId ? data.trainingPath : undefined}
          levelName={filters.levelId ? data.level : undefined}
        />
      </ReportFilters>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">
          Solicitudes hasta {formatEnrollmentApplicationDate(data.asOf)} · Edad al {formatEnrollmentApplicationDate(`${data.ageDate}T12:00:00Z`)}
        </p>
        <div>
          <ReportExportMenu href={exportHref} institutionId={institutionId} />
        </div>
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
                <TableCell>
                  <div className="font-medium">
                    {row.lastName}, {row.firstName}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    DNI <span className="tabular-nums">{row.documentNumber}</span>
                  </div>
                </TableCell>
                <TableCell>{row.age ?? unknown}</TableCell>
                <TableCell>{sex(row.recordedSex)}</TableCell>
                <TableCell>{row.nationality ?? unknown}</TableCell>
                <TableCell>{answer(row.secondaryCompleted)}</TableCell>
                <TableCell className="min-w-80 whitespace-normal">
                  {row.associations.length ? (
                    <div className="space-y-2">
                      {groupByPlan(row).map(([plan, entries]) => (
                        <div key={plan}>
                          <p className="text-muted-foreground text-xs text-pretty">{keepPlanYear(plan)}</p>
                          <ul>
                            {entries.map((entry) => (
                              <li key={entry.id}>
                                {entry.levelName ?? "Sin nivel"} · {entry.spaceName}
                                {entry.instrumentName ? ` · ${entry.instrumentName}` : null}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="text-muted-foreground text-xs">{row.trainingPath}</div>
                      <div>Sin espacios asociados</div>
                    </>
                  )}
                </TableCell>
                <TableCell>{row.preferredShift ?? unknown}</TableCell>
                <TableCell>{answer(row.mediaConsent)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={ENROLLMENT_APPLICATION_STATUS_CLASSNAMES[row.status]}>
                    {getEnrollmentApplicationStatusLabel(row.status)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ReportTableFrame>
    </>
  );
}
