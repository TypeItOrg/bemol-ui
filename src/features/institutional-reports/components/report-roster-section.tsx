import type { ReactElement, ReactNode } from "react";

import { UsersIcon, type LucideIcon } from "lucide-react";

import type { PaginatedResponse } from "@common/types/paginated-response.types";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import { CourseEnrollmentFilters } from "@features/course-enrollments/components/course-enrollment-filters";
import type { CourseEnrollmentPaginationParams } from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { AcademicReportRosterTable } from "@features/institutional-reports/components/academic-report-roster-table";
import { ReportSectionCard } from "@features/institutional-reports/components/report-section-card";
import type { InstrumentReportEnrollment } from "@features/institutional-reports/types/instrument-report-enrollment.types";
import type { ReportSelectedClass } from "@features/institutional-reports/types/report-selected-class.types";

export function ReportRosterSection({
  icon,
  year,
  selectedClass,
  enrollments,
  pagination: { size, status, academicStatus },
  emptyDescription,
  action,
}: {
  icon: LucideIcon;
  year: number;
  selectedClass: ReportSelectedClass | null;
  enrollments: PaginatedResponse<InstrumentReportEnrollment>;
  pagination: CourseEnrollmentPaginationParams;
  emptyDescription: string;
  action: ReactNode;
}): ReactElement {
  return (
    <ReportSectionCard
      icon={UsersIcon}
      title={selectedClass ? "Nómina de la clase" : "Nómina"}
      description={`Estudiantes de ${selectedClass ? "esta clase" : "todas las clases"}, sus horarios y su situación.`}
      details={
        selectedClass
          ? [
              { label: "Clase", value: selectedClass.courseClassLabel.replace(/^Clase /i, "") },
              { label: "Plan de estudios", value: formatStudyPlanLabel(selectedClass) },
              { label: "Ciclo lectivo", value: year },
            ]
          : undefined
      }
      action={action}
    >
      <CourseEnrollmentFilters size={size} status={status} academicStatus={academicStatus} defaultStatusLabel="Matrícula efectiva" />
      <AcademicReportRosterTable
        icon={icon}
        enrollments={enrollments}
        hasSearch={Boolean(status || academicStatus)}
        showClass={!selectedClass}
        emptyDescription={emptyDescription}
      />
    </ReportSectionCard>
  );
}
