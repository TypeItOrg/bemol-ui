import { z } from "zod";

export const contactRequestSchema = z.object({
  email: z.string().trim().max(150).pipe(z.email()),
});
