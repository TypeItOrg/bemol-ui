import type { BulkPublishClassResult } from "@features/course-enrollments/types/bulk-publish-class-result.types";

export type BulkPublishResult = {
  error?: string;
  publishedClasses?: number;
  publishedGrades?: number;
  deletedGrades?: number;
  failedClasses?: number;
  uncertainClasses?: number;
  uncertainClassIds?: string[];
  results?: BulkPublishClassResult[];
};
