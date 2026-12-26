import { z } from "zod";

export const GateChoiceCount = 6;

export const ParentGateChallengeSchema = z.strictObject({
  challengeId: z.string().uuid(),
  prompt: z.string().min(1),
  choices: z.array(z.string().min(1)).length(GateChoiceCount),
  attemptsRemaining: z.number().int().min(0).max(3),
  cooldownSecondsRemaining: z.number().int().min(0),
});
export type ParentGateChallenge = z.infer<typeof ParentGateChallengeSchema>;

export const GateChallengeCreateResponseSchema = ParentGateChallengeSchema;
export type GateChallengeCreateResponse = z.infer<
  typeof GateChallengeCreateResponseSchema
>;

export const GateChallengeParamsSchema = z.strictObject({
  challengeId: z.string().uuid(),
});
export type GateChallengeParams = z.infer<typeof GateChallengeParamsSchema>;

export const VerifyGateRequestSchema = z.strictObject({
  choiceIndex: z
    .number()
    .int()
    .min(0)
    .max(GateChoiceCount - 1),
});

export type VerifyGateRequest = z.infer<typeof VerifyGateRequestSchema>;

export const GatePassedSchema = z.strictObject({
  status: z.literal("passed"),
  gateToken: z.string().min(1),
  expiresAt: z.string().datetime(),
});
export type GatePassed = z.infer<typeof GatePassedSchema>;

export const GateWrongSchema = z.strictObject({
  status: z.literal("wrong"),
  challenge: ParentGateChallengeSchema,
  attemptsRemaining: z.number().int().min(0).max(3),
});
export type GateWrong = z.infer<typeof GateWrongSchema>;

export const GateLockedSchema = z.strictObject({
  status: z.literal("locked"),
  challenge: ParentGateChallengeSchema,
  cooldownSecondsRemaining: z.number().int().min(1),
});
export type GateLocked = z.infer<typeof GateLockedSchema>;

export const VerifyGateResponseSchema = z.discriminatedUnion("status", [
  GatePassedSchema,
  GateWrongSchema,
  GateLockedSchema,
]);
export type VerifyGateResponse = z.infer<typeof VerifyGateResponseSchema>;

export const GateCooldownResponseSchema = z.strictObject({
  error: z.strictObject({
    code: z.literal("gate_cooldown"),
    message_ar: z.string(),
    fields: z.strictObject({
      cooldownSecondsRemaining: z.coerce.number().int().min(1),
    }),
  }),
});
export type GateCooldownResponse = z.infer<typeof GateCooldownResponseSchema>;
