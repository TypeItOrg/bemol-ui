import type { ReactElement } from "react";

import { RouteIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";
import { isValidUuid } from "@common/utils/uuid.util";

import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import { StudentTrajectoryReportView } from "@features/institutional-reports/components/student-trajectory-report-view";
import { StudentTrajectorySelector } from "@features/institutional-reports/components/student-trajectory-selector";
import { fetchStudentAcademicTrajectory } from "@features/institutional-reports/services/student-trajectory-report.service";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export async function StudentTrajectoryReportSection({
  institutionId,
  academicYearId,
  studentId,
}: {
  institutionId: string;
  academicYearId?: string;
  studentId?: string;
}): Promise<ReactElement> {
  const validStudentId = isValidUuid(studentId) ? studentId : undefined;

  const trajectory = validStudentId ? await fetchStudentAcademicTrajectory(institutionId, validStudentId) : null;

  const selectedLabel = trajectory ? `${trajectory.studentName} · ${trajectory.documentNumber}` : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <ReportBackToDashboard academicYearId={academicYearId} />

      <SectionHeader
        icon={RouteIcon}
        title="Trayectoria académica por estudiante"
        description="Consultá espacios regularizados, aprobados y promocionados sin duplicar recursadas."
        descriptionBreakpoint="sm"
      />

      <StudentTrajectorySelector
        institutionId={institutionId}
        academicYearId={academicYearId}
        studentId={validStudentId}
        selectedLabel={selectedLabel}
      />

      {!validStudentId ? (
        <DashboardEmptyState
          icon={RouteIcon}
          title="Seleccioná un estudiante"
          description="Elegí un estudiante para consultar su progreso en el plan de estudios."
        />
      ) : null}

      {validStudentId && !trajectory ? (
        <DashboardEmptyState
          icon={RouteIcon}
          title="Estudiante no encontrado"
          description="No se encontró el estudiante seleccionado dentro de la institución."
        />
      ) : null}

      {trajectory ? <StudentTrajectoryReportView trajectory={trajectory} /> : null}
    </div>
  );
}
