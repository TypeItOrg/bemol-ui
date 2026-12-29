import type { ReactElement } from "react";

import Link from "next/link";

import { BookOpenIcon, UsersIcon } from "lucide-react";

import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";
import { getSafeReturnTo } from "@common/utils/return-to.util";

import { ACADEMIC_ENROLLMENT_STATUS_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportSectionCard } from "@features/institutional-reports/components/report-section-card";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import { ReportUnavailable } from "@features/institutional-reports/components/report-unavailable";
import { REPORT_PAGES } from "@features/institutional-reports/constants/report-pages.constants";
import { fetchReportAcademicYear } from "@features/institutional-reports/services/instrument-report.service";
import { fetchSpaceResultRoster } from "@features/institutional-reports/services/space-result-report.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import type { SpaceResultCategory } from "@features/institutional-reports/types/space-result-category.types";
import { formatApprovedSpacePlan, getReportAcademicYearId, getReportHref } from "@features/institutional-reports/utils/academic-report.util";
import { getSpaceResultFilters, getSpaceResultQuery } from "@features/institutional-reports/utils/space-result-query.util";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

export async function SpaceResultRoster({
  institutionId,
  searchParams,
  spaceId,
  category,
}: ReportContentProps & { spaceId: string; category: SpaceResultCategory }): Promise<ReactElement> {
  const academicYear = await fetchReportAcademicYear(institutionId, "REPORT_SPACE_RESULTS_READ", getReportAcademicYearId(searchParams));

  if (!academicYear) {
    return <ReportUnavailable description="El ciclo seleccionado no está disponible para este reporte." />;
  }

  const filters = getSpaceResultFilters(academicYear.id, searchParams);

  const query = { ...filters, spaceId, category };

  const { space, students } = await fetchSpaceResultRoster(institutionId, query, parsePaginationQuery(searchParams));

  const fallback = getReportHref({ ...filters, report: "approvals" });

  const safe = new URL(getSafeReturnTo(searchParams.returnTo, fallback), "https://bemol.invalid");

  const listHref =
    safe.pathname === "/reports" &&
    safe.searchParams.get("report") === "approvals" &&
    !safe.searchParams.has("spaceId") &&
    Object.entries(filters).every(([key, value]) => (safe.searchParams.get(key) ?? undefined) === value)
      ? safe.pathname + safe.search
      : fallback;

  const approved = category === "APPROVED";

  const label = approved ? "Aprobados" : "Regularizados";

  const alternate = getReportHref({ ...query, report: "approvals", category: approved ? "REGULARIZED" : "APPROVED", returnTo: listHref });

  const exportHref = `/api/institutional/reports/space-results/export?${getSpaceResultQuery(query)}`;

  return (
    <PlatformPageShell
      minViewportHeight
      title={space.name}
      breadcrumb={
        <InstitutionalBreadcrumb
          segmentHrefs={{ reports: getReportHref({ academicYearId: academicYear.id }) }}
          trailingParents={[{ label: REPORT_PAGES.approvals.title, href: listHref }]}
          trailingLabel={space.name}
        />
      }
      backHref={listHref}
      actions={<PlatformPageIcon icon={BookOpenIcon} />}
    >
      <DataTableNavigationProvider>
        <ReportSectionCard
          icon={UsersIcon}
          title={`Nómina de ${label.toLowerCase()}`}
          description={approved ? "Estudiantes que aprobaron o promocionaron este espacio." : "Estudiantes que regularizaron este espacio."}
          details={[
            { label: "Plan de estudios", value: formatApprovedSpacePlan(space) },
            { label: "Nivel", value: space.academicLevelName ?? "Sin nivel" },
            { label: "Ciclo lectivo", value: academicYear.year },
          ]}
          action={
            <div className="grid gap-2 @2xs/section-header:grid-cols-2 @xl/section-header:grid-cols-[auto_auto]">
              <Button asChild>
                <Link href={alternate} prefetch={false}>
                  Ver {approved ? "regularizados" : "aprobados"}
                </Link>
              </Button>
              <ReportExportMenu href={exportHref} institutionId={institutionId} />
            </div>
          }
        >
          <ReportTableFrame
            data={students}
            hasSearch={false}
            copy={{
              icon: <UsersIcon className="size-5" aria-hidden="true" />,
              singular: "estudiante",
              plural: "estudiantes",
              emptyTitle: "No hay estudiantes en esta categoría",
              emptyDescription: "Los resultados registrados para este espacio van a aparecer acá.",
            }}
          >
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Estudiante</TableHead>
                  <TableHead>Resultado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.items.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      {row.lastName}, {row.firstName}
                    </TableCell>
                    <TableCell>
                      <Badge variant={approved ? "success" : "secondary"}>{ACADEMIC_ENROLLMENT_STATUS_LABELS[row.academicStatus]}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ReportTableFrame>
        </ReportSectionCard>
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
