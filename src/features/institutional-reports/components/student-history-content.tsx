import type { ReactElement } from "react";

import { RouteIcon } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { parsePaginationQuery } from "@common/utils/pagination-query.util";

import { ACADEMIC_ENROLLMENT_STATUS_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";
import { ReportExportMenu } from "@features/institutional-reports/components/report-export-menu";
import { ReportTableFrame } from "@features/institutional-reports/components/report-table-frame";
import { StudentHistoryFilters } from "@features/institutional-reports/components/student-history-filters";
import { fetchHistoryOption, fetchStudentHistory } from "@features/institutional-reports/services/student-history.service";
import type { ReportContentProps } from "@features/institutional-reports/types/report-content-props.types";
import { getHistoryFilters, historyQuery } from "@features/institutional-reports/utils/student-history.util";

const copy = {
  icon: <RouteIcon className="size-5" aria-hidden="true" />,
  singular: "logro",
  plural: "logros",
  emptyTitle: "Este estudiante todavía no tiene logros registrados",
  emptyDescription: "Acá aparecen los espacios regularizados, aprobados o promocionados.",
};

export async function StudentHistoryContent({ institutionId, searchParams }: ReportContentProps): Promise<ReactElement> {
  const filters = getHistoryFilters(searchParams);

  if (!filters.studentId) {
    return (
      <>
        <StudentHistoryFilters institutionId={institutionId} filters={filters} />
        <ReportEmptyState
          icon={<RouteIcon className="size-5" aria-hidden="true" />}
          title="Seleccioná un estudiante para consultar su trayectoria"
          description="Acá vas a ver sus logros de todos los ciclos lectivos."
        />
      </>
    );
  }

  const { page, size } = parsePaginationQuery(searchParams);

  const [{ student, achievements }, trainingPathId, studyPlanId, levelId, academicYearId] = await Promise.all([
    fetchStudentHistory(institutionId, filters, page, size),
    fetchHistoryOption(institutionId, filters, "trainingPathId"),
    fetchHistoryOption(institutionId, filters, "studyPlanId"),
    fetchHistoryOption(institutionId, filters, "levelId"),
    fetchHistoryOption(institutionId, filters, "academicYearId"),
  ]);

  const labels = { trainingPathId, studyPlanId, levelId, academicYearId };

  const exportHref = `/api/institutional/reports/student-history/export?${historyQuery(filters)}`;

  const hasFilters = Object.entries(filters).some(([key, value]) => key !== "studentId" && Boolean(value));

  return (
    <>
      <StudentHistoryFilters institutionId={institutionId} filters={filters} student={student} labels={labels} />
      <div className="flex justify-end">
        <ReportExportMenu href={exportHref} institutionId={institutionId} />
      </div>
      <ReportTableFrame copy={copy} data={achievements} hasSearch={hasFilters}>
        <Table className="min-w-192">
          <TableHeader className="bg-muted">
            <TableRow className="h-11">
              <TableHead>Espacio</TableHead>
              <TableHead>Plan y versión</TableHead>
              <TableHead>Trayecto</TableHead>
              <TableHead>Nivel</TableHead>
              <TableHead>Ciclo del logro</TableHead>
              <TableHead>Resultado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {achievements.items.map((row) => (
              <TableRow key={row.spaceId}>
                <TableCell className="font-medium">{row.spaceName}</TableCell>
                <TableCell>
                  {row.studyPlanName} · v{row.studyPlanVersion}
                </TableCell>
                <TableCell>{row.trainingPathName}</TableCell>
                <TableCell>{row.academicLevelNumber ?? row.academicLevelName?.replace(/^Nivel\s+(?=\d+$)/i, "") ?? "Sin nivel"}</TableCell>
                <TableCell>{row.academicYear}</TableCell>
                <TableCell>{ACADEMIC_ENROLLMENT_STATUS_LABELS[row.academicStatus]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ReportTableFrame>
    </>
  );
}
