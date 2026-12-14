import type { BulkPublishClassStatus } from "@features/course-enrollments/types/bulk-publish-class-status.types";

export type BulkPublishClassResult = {
  classId: string;
  status: BulkPublishClassStatus;
  publishedGrades?: number;
  deletedGrades?: number;
  affectedStudents?: number;
  error?: string;
};
