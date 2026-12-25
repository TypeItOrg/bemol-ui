import type { ReactElement } from "react";

import { UsersIcon } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { isHttpResponseError, parseHttpResponse } from "@common/utils/http-response-error.util";
import { isValidUuid } from "@common/utils/uuid.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { DemographicRangeFilters } from "@features/institutional-reports/components/demographic-range-filters";
import { DemographicReportOptions } from "@features/institutional-reports/components/demographic-report-options";
import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import type { DemographicReport } from "@features/institutional-reports/types/demographic-report.types";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import { demographicQuery } from "@features/institutional-reports/utils/demographic-report-query.util";

const dateLabel = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeZone: "UTC" });

export async function DemographicReportContent({
  institutionId,
  searchParams,
  academicYear,
}: ReportContentProps & { academicYear: Pick<AcademicYear, "id" | "year"> }): Promise<ReactElement> {
  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const levelId = isValidUuid(searchParams.levelId) ? searchParams.levelId : undefined;

  const ageRanges = typeof searchParams.ageRanges === "string" ? searchParams.ageRanges : undefined;

  const startDate = typeof searchParams.startDate === "string" ? searchParams.startDate : undefined;

  const endDate = typeof searchParams.endDate === "string" ? searchParams.endDate : undefined;

  const params = { academicYearId: academicYear.id, trainingPathId, levelId, ageRanges, startDate, endDate };

  let data: DemographicReport | undefined;

  let error: string | undefined;

  try {
    const response = await institutionalApiFetch(`/api/v1/institutions/${institutionId}/academic-reports/demographics?${demographicQuery(params)}`);

    data = await parseHttpResponse<DemographicReport>(response, "No se pudo cargar el reporte demográfico.");
  } catch (failure) {
    if (!isHttpResponseError(failure, 400) && !isHttpResponseError(failure, 404)) {
      throw failure;
    }

    error = failure.message;
  }

  const exportHref = data
    ? `/api/institutional/reports/demographics?${demographicQuery({ ...params, startDate: data.startDate, endDate: data.endDate, asOf: data.asOf, ageRanges: data.ageRanges })}`
    : undefined;

  return (
    <>
      <ReportFilters institutionId={institutionId} academicYear={academicYear} operation="REPORT_DEMOGRAPHICS_READ">
        <DemographicReportOptions
          institutionId={institutionId}
          academicYearId={academicYear.id}
          trainingPathId={trainingPathId}
          pathName={data?.trainingPath}
          levelId={levelId}
          levelName={data?.level}
        />
      </ReportFilters>
      <DemographicRangeFilters
        key={JSON.stringify([academicYear.id, ageRanges, startDate, endDate])}
        institutionId={institutionId}
        ageRanges={ageRanges}
        startDate={startDate}
        endDate={endDate}
        needsDates={Boolean(error || startDate || endDate)}
        exportHref={exportHref}
      />
      {data ? <DemographicResults data={data} /> : <ReportUnavailable description={error ?? "No hay resultados disponibles."} />}
    </>
  );
}

function DemographicResults({ data }: { data: DemographicReport }): ReactElement {
  return (
    <>
      <p className="text-muted-foreground text-sm">
        Período del {dateLabel.format(new Date(data.startDate))} al {dateLabel.format(new Date(data.endDate))}
      </p>
      {data.totalStudents === 0 ? (
        <ReportEmptyState
          icon={<UsersIcon className="size-5" aria-hidden="true" />}
          title="Sin matrícula efectiva"
          description="No hay estudiantes para los filtros y el período seleccionados."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.groups.map(({ title, counts }) => (
            <section key={title} className="min-w-0 rounded-lg border">
              <h2 className="px-4 py-3 font-semibold">{title}</h2>
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead scope="col">Categoría</TableHead>
                    <TableHead scope="col" className="text-right">
                      Estudiantes
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {counts.map(({ label, students }) => (
                    <TableRow key={label}>
                      <TableCell>{label}</TableCell>
                      <TableCell className="text-right tabular-nums">{reportNumberFormatter.format(students)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
