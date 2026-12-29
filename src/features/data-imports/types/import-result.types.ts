import type { ImportType } from "@features/data-imports/types/import-type.types";

export type ImportResult = {
  runId: string;
  type: ImportType;
  confirmedAt: string;
  actorId: string;
  status: "SUCCEEDED";
  entityCounts: Record<string, number>;
};
