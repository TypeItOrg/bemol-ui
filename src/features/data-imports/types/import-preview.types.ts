import type { ImportIssue } from "@features/data-imports/types/import-issue.types";
import type { ImportPreviewRow } from "@features/data-imports/types/import-preview-row.types";
import type { ImportType } from "@features/data-imports/types/import-type.types";

export type ImportPreview = {
  type: ImportType;
  schemaVersion: number;
  confirmable: boolean;
  validationId: string | null;
  expiresAt: string | null;
  counts: { totalRows: number; validRows: number; reusableRows: number; errorRows: number };
  entityCounts: Record<string, number>;
  issues: ImportIssue[];
  rows: ImportPreviewRow[];
};
