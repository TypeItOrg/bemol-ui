import type { z } from "zod";

import type { reportExportDataSchema } from "@features/institutional-reports/schemas/report-export-data.schema";

export type ReportExportData = z.infer<typeof reportExportDataSchema>;
