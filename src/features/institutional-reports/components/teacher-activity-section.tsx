import type { ReactElement } from "react";

import { GraduationCapIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { ReportBackToDashboard } from "@features/institutional-reports/components/report-back-to-dashboard";
import { TeacherActivityDetailView } from "@features/institutional-reports/components/teacher-activity-detail";
import { TeacherActivityFilters } from "@features/institutional-reports/components/teacher-activity-filters";
import { TeacherActivityOverview } from "@features/institutional-reports/components/teacher-activity-overview";
import {
  fetchTeacherActivityDetail,
  fetchTeacherActivityReport,
  fetchTeacherActivityTrainingPathLabel,
} from "@features/institutional-reports/services/teacher-activity-report.service";

export async function TeacherActivitySection({
  institutionId,
  academicYear,
  trainingPathId,
  teacherId,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  trainingPathId?: string;
  teacherId?: string;
}): Promise<ReactElement> {
  const filters = {
    academicYearId: academicYear.id,
    trainingPathId,
  };

  const trainingPathLabel = await fetchTeacherActivityTrainingPathLabel(institutionId, trainingPathId);

  if (teacherId) {
    const detail = await fetchTeacherActivityDetail(institutionId, teacherId, filters);

    if (detail) {
      return (
        <TeacherActivityDetailView
          institutionId={institutionId}
          academicYear={academicYear}
          filters={filters}
          trainingPathLabel={trainingPathLabel}
          detail={detail}
        />
      );
    }
  }

  const report = await fetchTeacherActivityReport(institutionId, filters);

  const reportKey = JSON.stringify([academicYear.id, trainingPathId ?? ""]);

  return (
    <>
      <ReportBackToDashboard academicYearId={academicYear.id} />
      <SectionHeader
        icon={GraduationCapIcon}
        title="Actividad académica por docente"
        description="Cátedras, horarios y estudiantes únicos a cargo de cada docente, incluyendo clases compartidas."
        descriptionBreakpoint="sm"
      />
      <TeacherActivityFilters
        institutionId={institutionId}
        academicYear={academicYear}
        trainingPathId={trainingPathId}
        trainingPathLabel={trainingPathLabel}
      />
      <TeacherActivityOverview key={reportKey} report={report} filters={filters} />
    </>
  );
}
