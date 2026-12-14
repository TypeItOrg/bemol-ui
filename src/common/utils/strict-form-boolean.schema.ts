import { z } from "zod";

export function createStrictFormBooleanSchema(message: string) {
  return z.enum(["true", "false"], { error: message }).transform((value) => value === "true");
}
