import type { ReactElement } from "react";

import { UsersIcon } from "lucide-react";

import { isHttpResponseError, parseHttpResponse } from "@common/utils/http-response-error.util";
import { isValidUuid } from "@common/utils/uuid.util";

import { fetchPage } from "@features/academic/services/academic-resource-read.service";
import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { institutionalApiFetch } from "@features/institutional-auth/services/institutional-api-fetch.service";
import { DemographicRangeFilters } from "@features/institutional-reports/components/demographic-range-filters";
import { DemographicReportGroup } from "@features/institutional-reports/components/demographic-report-group";
import { DemographicReportOptions } from "@features/institutional-reports/components/demographic-report-options";
import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportFilters } from "@features/institutional-reports/components/report-filters";
import { ReportSectionCard } from "@features/institutional-reports/components/report-section-card";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import type { DemographicReport } from "@features/institutional-reports/types/demographic-report.types";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import { DEFAULT_AGE_RANGES, demographicQuery } from "@features/institutional-reports/utils/demographic-report-query.util";

const dateLabel = new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });

export async function DemographicReportContent({
  institutionId,
  searchParams,
  academicYear,
}: ReportContentProps & { academicYear: Pick<AcademicYear, "id" | "year"> }): Promise<ReactElement> {
  const trainingPathId = isValidUuid(searchParams.trainingPathId) ? searchParams.trainingPathId : undefined;

  const levelId = isValidUuid(searchParams.levelId) ? searchParams.levelId : undefined;

  const ageRanges = typeof searchParams.ageRanges === "string" ? searchParams.ageRanges : DEFAULT_AGE_RANGES;

  const params = { academicYearId: academicYear.id, trainingPathId, levelId, ageRanges };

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

  // A failed report carries no names, so the applied path is looked up.
  const pathOptions =
    trainingPathId && !data
      ? await fetchPage<{ id: string; name: string }>(AcademicScope.INSTITUTIONAL, institutionId, "academic-options/training-paths", {
          operation: "REPORT_DEMOGRAPHICS_READ",
          id: trainingPathId,
          size: 1,
        }).catch(() => undefined)
      : undefined;

  const exportHref = `/api/institutional/reports/demographics?${demographicQuery({ ...params, endDate: data?.endDate, asOf: data?.asOf, ageRanges: data?.ageRanges })}`;

  return (
    <>
      <ReportFilters
        institutionId={institutionId}
        academicYear={academicYear}
        operation="REPORT_DEMOGRAPHICS_READ"
        className="grid @lg/page-shell:grid-cols-2 @4xl/page-shell:grid-cols-4"
      >
        <DemographicReportOptions
          institutionId={institutionId}
          academicYearId={academicYear.id}
          trainingPathId={trainingPathId}
          pathName={data?.trainingPath ?? pathOptions?.items[0]?.name ?? "Trayecto no disponible"}
          levelId={levelId}
          levelName={data?.level ?? "Nivel no disponible"}
        />
        <DemographicRangeFilters ageRanges={ageRanges} />
      </ReportFilters>
      {data ? (
        <ReportSectionCard
          icon={UsersIcon}
          title="Composición de la matrícula"
          description="Estudiantes inscriptos, agrupados por sus datos registrados."
          details={[
            { label: "Estudiantes", value: reportNumberFormatter.format(data.totalStudents) },
            { label: "Ciclo lectivo", value: data.year },
            { label: "Matrícula hasta", value: dateLabel.format(new Date(data.endDate)) },
          ]}
          action={<ReportExportMenu href={exportHref} institutionId={institutionId} />}
        >
          <DemographicResults data={data} />
        </ReportSectionCard>
      ) : (
        <ReportUnavailable description={error ?? "No hay resultados disponibles."} />
      )}
    </>
  );
}

function DemographicResults({ data }: { data: DemographicReport }): ReactElement {
  return data.totalStudents === 0 ? (
    <ReportEmptyState
      icon={<UsersIcon className="size-5" aria-hidden="true" />}
      title="Sin matrícula efectiva"
      description="No hay estudiantes para los filtros y el período seleccionados."
    />
  ) : (
    <div className="grid gap-4 @2xl:grid-cols-2">
      {data.groups.map((group) => (
        <DemographicReportGroup key={group.title} group={group} total={data.totalStudents} />
      ))}
    </div>
  );
}
