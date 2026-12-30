import { z } from "zod";

import { AgeYearsSchema } from "../children/schemas";
import {
  BehaviorTypeSchema,
  TriggerContextSchema,
  type BehaviorType,
} from "../home/schemas";

/** Shared enum unions for the guided intake answers. */
export const ParentReactionSchema = z.enum([
  "hit",
  "threatened",
  "yelled",
  "blamed",
  "ignored",
  "gave_in",
  "nothing_yet",
]);
export type ParentReaction = z.infer<typeof ParentReactionSchema>;

export const SafetySignalSchema = z.enum([
  "someone_was_hurt",
  "child_hurt_self",
  "happens_very_often",
  "developmental_regression",
  "worried_about_safety",
  "none",
]);
export type SafetySignal = z.infer<typeof SafetySignalSchema>;

/** Which behavior belongs to which trigger context (mirrors the conversations checks). */
export const behaviorsByContext: Readonly<
  Record<z.infer<typeof TriggerContextSchema>, readonly BehaviorType[]>
> = {
  play: ["refuse_share", "hit", "throw_toys", "scream"],
  food: ["refuse_food", "cry_at_table", "throw_or_play_with_food"],
  sleep: ["stall_bedtime", "cry_bedtime", "leave_bed"],
  transition: ["refuse_to_stop", "scream_on_leaving", "refuse_instruction"],
};

const MaxNoteLength = 140;

/** Reactions must be nonempty, and `nothing_yet` must stand alone. */
const ReactionsSchema = z
  .array(ParentReactionSchema)
  .min(1)
  .superRefine((reactions, ctx) => {
    if (reactions.includes("nothing_yet") && reactions.length > 1)
      ctx.addIssue({
        code: "custom",
        message: "nothing_yet cannot be combined with other reactions",
      });
  });

/** Safety signals must be nonempty, and `none` must stand alone. */
const SignalsSchema = z
  .array(SafetySignalSchema)
  .min(1)
  .superRefine((signals, ctx) => {
    if (signals.includes("none") && signals.length > 1)
      ctx.addIssue({
        code: "custom",
        message: "none cannot be combined with other safety signals",
      });
  });

/**
 * The stored draft: every field optional so a half finished wizard can save.
 * The note is never part of the draft (the database rejects it too).
 */
export const IntakeDraftPayloadSchema = z
  .strictObject({
    ageAtSituation: AgeYearsSchema.optional(),
    triggerContext: TriggerContextSchema.optional(),
    behaviorType: BehaviorTypeSchema.optional(),
    parentReactions: ReactionsSchema.optional(),
    safetySignals: SignalsSchema.optional(),
  })
  .refine(
    (value) =>
      value.triggerContext === undefined ||
      value.behaviorType === undefined ||
      behaviorsByContext[value.triggerContext].includes(value.behaviorType),
    { message: "behaviorType does not belong to triggerContext" },
  );
export type IntakeDraftPayload = z.infer<typeof IntakeDraftPayloadSchema>;

export const SaveIntakeDraftRequestSchema = IntakeDraftPayloadSchema;
export type SaveIntakeDraftRequest = IntakeDraftPayload;

export const IntakeDraftResponseSchema = z.strictObject({
  draft: IntakeDraftPayloadSchema.nullable(),
});
export type IntakeDraftResponse = z.infer<typeof IntakeDraftResponseSchema>;

export const IntakeDraftOkResponseSchema = z.strictObject({
  ok: z.literal(true),
});
export type IntakeDraftOkResponse = z.infer<typeof IntakeDraftOkResponseSchema>;

/**
 * The final submission: everything required, plus the optional note that is
 * screened in memory and discarded, never stored.
 */
export const SubmitIntakeRequestSchema = z
  .strictObject({
    ageAtSituation: AgeYearsSchema,
    triggerContext: TriggerContextSchema,
    behaviorType: BehaviorTypeSchema,
    parentReactions: ReactionsSchema,
    safetySignals: SignalsSchema,
    optionalNote: z
      .string()
      .trim()
      .max(MaxNoteLength)
      .transform((note) => (note.length > 0 ? note : null))
      .nullable()
      .optional(),
  })
  .refine(
    (value) =>
      behaviorsByContext[value.triggerContext].includes(value.behaviorType),
    { message: "behaviorType does not belong to triggerContext" },
  );
export type SubmitIntakeRequest = z.infer<typeof SubmitIntakeRequestSchema>;

export const SubmitIntakeResponseSchema = z.strictObject({
  conversationId: z.string().uuid(),
  state: z.enum(["safety_screening"]),
  next: z.enum(["safety_screen"]),
});
export type SubmitIntakeResponse = z.infer<typeof SubmitIntakeResponseSchema>;

/** Height of the optional note field on mobile. */
export const INTAKE_NOTE_MAX_LENGTH = MaxNoteLength;
