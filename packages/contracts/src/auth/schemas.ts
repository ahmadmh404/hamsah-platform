import { z } from "zod";

export const SignInRequestSchema = z.strictObject({
  identifier: z.string().email(),
});

export type SignInRequest = z.infer<typeof SignInRequestSchema>;

export const VerifyCodeRequestSchema = z.strictObject({
  code: z.string().length(6),
});

export type VerifyCodeRequest = z.infer<typeof VerifyCodeRequestSchema>;
