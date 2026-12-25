export const TEACHER_REPORT_FILTERS = [
  "view",
  "academicYearId",
  "trainingPathId",
  "teacherId",
  "search",
  "classId",
  "status",
  "academicStatus",
] as const;

export function getTeacherReportQuery(input: Record<string, string | undefined>): URLSearchParams {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(input)) {
    if (value) {
      query.set(key, value);
    }
  }

  return query;
}
