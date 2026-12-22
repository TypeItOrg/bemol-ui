import { COURSE_DAY_LABELS } from "@features/course-enrollments/constants/course-enrollment.constants";
import type { TeacherActivityFiltersValue } from "@features/institutional-reports/types/teacher-activity-filters.types";
import type { TeacherActivitySchedule } from "@features/institutional-reports/types/teacher-activity-schedule.types";

export function getTeacherActivityHref(filters: TeacherActivityFiltersValue, teacherId?: string): string {
  const params = new URLSearchParams({
    report: "teachers",
    academicYearId: filters.academicYearId,
  });

  if (filters.trainingPathId) {
    params.set("trainingPathId", filters.trainingPathId);
  }

  if (teacherId) {
    params.set("teacherId", teacherId);
  }

  return `/reports?${params}`;
}

export function formatTeacherSchedule(schedule: TeacherActivitySchedule): string {
  const day = COURSE_DAY_LABELS[schedule.dayOfWeek] ?? schedule.dayOfWeek;

  const start = schedule.startTime.slice(0, 5);

  const end = schedule.endTime.slice(0, 5);

  return `${day} ${start} - ${end}`;
}
