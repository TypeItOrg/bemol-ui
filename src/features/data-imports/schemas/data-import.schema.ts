import { z } from "zod";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
export const importTypeSchema = z.enum(["people-students", "course-enrollments"]);
export const importFileSchema = z
  .file()
  .min(1)
  .max(MAX_IMPORT_BYTES)
  .refine((file) => /\.xlsx$/i.test(file.name));
export const importYearSchema = z.string().regex(/^\d{4}$/);
export const validationIdSchema = z.uuid();
