import { z } from "zod";

export const HealthResponseSchema = z
  .object({
    status: z.literal("ok"),
    timestamp: z.string().datetime(),
  })
  .strict();

export type HealthResponse = z.infer<typeof HealthResponseSchema>;
