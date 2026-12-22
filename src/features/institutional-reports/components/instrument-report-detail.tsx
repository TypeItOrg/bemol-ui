import type { ReactElement } from "react";

import Link from "next/link";

import { Music2Icon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { CourseEnrollmentPagination } from "@features/course-enrollments/components/course-enrollment-pagination";
import { COURSE_ENROLLMENT_STATUS } from "@features/course-enrollments/types/course-enrollment-status.types";
import type { CourseEnrollment } from "@features/course-enrollments/types/course-enrollment.types";
import { getCourseEnrollmentSituationLabel } from "@features/course-enrollments/utils/course-enrollment-situation.util";
import type { InstrumentEnrollmentCount } from "@features/institutional-reports/types/instrument-enrollment-count.types";
import type { InstrumentReportMetric } from "@features/institutional-reports/types/instrument-report-metric.types";
import {
  getInstrumentStudentCount,
  getInstrumentStudentLabel,
  reportNumberFormatter,
} from "@features/institutional-reports/utils/instrument-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function InstrumentReportDetail({
  academicYear,
  instrument,
  metric,
  data,
  backHref,
}: {
  academicYear: number;
  instrument: InstrumentEnrollmentCount;
  metric: InstrumentReportMetric;
  data: PaginatedResponse<CourseEnrollment>;
  backHref: string;
}): ReactElement {
  const count = getInstrumentStudentCount(instrument, metric);

  return (
    <>
      <div>
        <Button asChild variant="outline" size="lg">
          <Link href={backHref}>Volver</Link>
        </Button>
      </div>
      <SectionHeader icon={Music2Icon} title={instrument.instrumentName} description={`Ciclo lectivo ${academicYear}`} descriptionBreakpoint="sm" />
      <p className="text-muted-foreground flex flex-wrap items-baseline gap-x-2 px-1">
        <strong className="text-primary text-4xl leading-none font-semibold tabular-nums">{reportNumberFormatter.format(count)}</strong>
        <span>{getInstrumentStudentLabel(count, metric)}</span>
      </p>
      {data.items.length === 0 ? (
        <DashboardEmptyState
          icon={Music2Icon}
          title={data.totalItems > 0 ? "No hay cursadas en esta página" : "No hay cursadas para mostrar"}
          description={data.totalItems > 0 ? "Usá la paginación para volver a una página con resultados." : "No hay cursadas para esta selección."}
        />
      ) : (
        <section aria-labelledby="instrument-report-enrollments" className="flex flex-col gap-2">
          <h3 id="instrument-report-enrollments" className="px-1 text-sm font-semibold">
            Cursadas
          </h3>
          <ul className="divide-y border-y">
            {data.items.map(({ id, studentName, academicSpaceName, courseClassLabel, status, academicStatus }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2 py-3 sm:px-3">
                <div className="min-w-0 flex-[1_1_12rem] wrap-anywhere">
                  <p className="text-sm font-medium">{studentName}</p>
                  <p className="text-muted-foreground mt-0.5 text-sm">
                    {academicSpaceName} · {courseClassLabel}
                  </p>
                </div>
                {metric === "total" ? (
                  <Badge variant={status === COURSE_ENROLLMENT_STATUS.ENROLLED ? "success" : "secondary"}>
                    {getCourseEnrollmentSituationLabel(status, academicStatus)}
                  </Badge>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.totalPages > 1 || (data.page > 0 && data.totalItems > 0) ? (
        <CourseEnrollmentPagination page={data.page} size={data.size} totalItems={data.totalItems} totalPages={data.totalPages} />
      ) : null}
    </>
  );
}
