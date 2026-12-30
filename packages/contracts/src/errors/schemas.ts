import { z } from "zod";

/** Error codes shared across every API boundary. */
export const ErrorCodeSchema = z.enum([
  "unauthenticated",
  "not_found",
  "validation",
  "age_out_of_scope",
  "gate_required",
  "gate_cooldown",
  "conflict",
  "rate_limited",
  "internal",
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const ErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: ErrorCodeSchema,
        message_ar: z.string(),
        fields: z.record(z.string(), z.string()).optional(),
      })
      .strict(),
  })
  .strict();

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
