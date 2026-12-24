import { z } from "zod";

export const HomeQuerySchema = z.strictObject({});

export const HomeResponseSchema = z.strictObject({
  isFirstRun: z.boolean(),
});
export type HomeResponse = z.infer<typeof HomeResponseSchema>;
