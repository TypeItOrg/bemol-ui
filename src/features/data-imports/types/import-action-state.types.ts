import type { ImportPreview } from "@features/data-imports/types/import-preview.types";
import type { ImportResult } from "@features/data-imports/types/import-result.types";

export type ImportActionState = {
  error?: string;
  requiresValidation?: boolean;
  preview?: ImportPreview;
  result?: ImportResult;
};
