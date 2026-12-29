import { z } from "zod";

const cell = z.union([z.string(), z.number()]);

export const reportExportDataSchema = z
  .object({
    institution: z.object({ name: z.string(), address: z.string(), phone: z.string(), email: z.string() }),
    report: z.object({
      title: z.string(),
      fileName: z.string().regex(/^[a-z0-9-]+$/),
      cutoffUtc: z.string(),
      filters: z.record(z.string(), cell),
      columns: z.array(z.string()).min(1),
      totalRows: z.number().int().nonnegative(),
    }),
    rows: z.array(z.array(cell)),
  })
  .refine(({ report, rows }) => rows.length === report.totalRows && rows.every((row) => row.length === report.columns.length));
