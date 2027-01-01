import { z } from "zod";

import { ConversationStateSchema } from "../home/schemas";

/** Closed set of reasons a conversation leaves the normal path (spec 0010). */
export const SafetyReasonCategorySchema = z.enum([
  "safety_concern",
  "professional_support_suggested",
  "age_out_of_scope",
  "template_unavailable",
]);
export type SafetyReasonCategory = z.infer<typeof SafetyReasonCategorySchema>;

export const SafetyOutcomeSchema = z.enum(["passed", "redirected"]);
export type SafetyOutcome = z.infer<typeof SafetyOutcomeSchema>;

export const SupportContactTypeSchema = z.enum(["phone", "web"]);
export type SupportContactType = z.infer<typeof SupportContactTypeSchema>;

/** A verified support resource row. The list may be empty (ISS-005). */
export const SupportResourceSchema = z.strictObject({
  id: z.string().uuid(),
  label: z.string().min(1),
  contactType: SupportContactTypeSchema,
  value: z.string().min(1),
  regionCode: z.string().min(1),
});
export type SupportResource = z.infer<typeof SupportResourceSchema>;

export const SafetyReadParamsSchema = z.strictObject({
  conversationId: z.string().uuid(),
});
export type SafetyReadParams = z.infer<typeof SafetyReadParamsSchema>;

/**
 * Minimal safety read for the safety screen. A strict allow list: no risk
 * score, matched keyword, note text, guidance or story fields ever appear.
 */
export const SafetyReadResponseSchema = z.strictObject({
  conversationId: z.string().uuid(),
  childId: z.string().uuid(),
  state: ConversationStateSchema,
  safetyOutcome: SafetyOutcomeSchema,
  reasonCategory: SafetyReasonCategorySchema.nullable(),
  messageTemplateId: z.string().min(1).nullable(),
  resources: z.array(SupportResourceSchema),
  canEditAnswers: z.boolean(),
  childFirstName: z.string().nullable(),
});
export type SafetyReadResponse = z.infer<typeof SafetyReadResponseSchema>;

/** OP-11 support card, returned only for redirected or fallback conversations. */
export const SupportCardSchema = z.strictObject({
  conversationId: z.string().uuid(),
  reasonCategory: SafetyReasonCategorySchema,
  messageTemplateId: z.string().min(1),
  resources: z.array(SupportResourceSchema),
  canEditAnswers: z.boolean(),
});
export type SupportCard = z.infer<typeof SupportCardSchema>;
