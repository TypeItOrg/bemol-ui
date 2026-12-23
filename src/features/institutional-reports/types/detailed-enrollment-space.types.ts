export type DetailedEnrollmentSpace = {
  courseId: string;
  academicSpaceName: string;
  academicLevelName: string | null;
  instrumentName: string | null;
  courseStatus: "PENDING" | "WAITLISTED" | "ENROLLED" | "REJECTED" | "CANCELLED";
};
