import { z } from "zod";

export const HomeQuerySchema = z.strictObject({
  childId: z.string().uuid().optional(),
});

export const TriggerContextSchema = z.enum([
  "play",
  "food",
  "sleep",
  "transition",
]);
export const BehaviorTypeSchema = z.enum([
  "refuse_share",
  "hit",
  "throw_toys",
  "scream",
  "refuse_food",
  "cry_at_table",
  "throw_or_play_with_food",
  "stall_bedtime",
  "cry_bedtime",
  "leave_bed",
  "refuse_to_stop",
  "scream_on_leaving",
  "refuse_instruction",
]);
export const ConversationStateSchema = z.enum([
  "intake_in_progress",
  "safety_screening",
  "redirected",
  "fallback_no_template",
  "guidance_ready",
  "story_rendering",
  "story_ready",
  "story_failed",
  "story_watched",
  "checkin_due",
  "closed",
]);
export const StoryStatusSchema = z.enum([
  "queued",
  "rendering",
  "ready",
  "failed",
]);
export type StoryStatus = z.infer<typeof StoryStatusSchema>;
export type TriggerContext = z.infer<typeof TriggerContextSchema>;
export type BehaviorType = z.infer<typeof BehaviorTypeSchema>;
export type ConversationState = z.infer<typeof ConversationStateSchema>;

export const ActiveSituationSchema = z.strictObject({
  conversationId: z.string().uuid(),
  childFirstName: z.string().nullable(),
  triggerContext: TriggerContextSchema,
  behaviorType: BehaviorTypeSchema,
  state: ConversationStateSchema,
  storyStatus: StoryStatusSchema.nullable(),
  createdAt: z.string().datetime(),
});
export type ActiveSituation = z.infer<typeof ActiveSituationSchema>;

export const CheckInReminderSchema = z.strictObject({
  conversationId: z.string().uuid(),
  childFirstName: z.string().nullable(),
  triggerContext: TriggerContextSchema,
  dueAt: z.string().datetime(),
});
export type CheckInReminder = z.infer<typeof CheckInReminderSchema>;

export const RecentSituationSchema = z.strictObject({
  conversationId: z.string().uuid(),
  triggerContext: TriggerContextSchema,
  behaviorType: BehaviorTypeSchema,
  createdAt: z.string().datetime(),
});
export type RecentSituation = z.infer<typeof RecentSituationSchema>;

export const HomeResponseSchema = z.strictObject({
  isFirstRun: z.boolean(),
  selectedChildId: z.string().uuid().nullable(),
  activeSituation: ActiveSituationSchema.nullable(),
  checkIn: CheckInReminderSchema.nullable(),
  recent: z.array(RecentSituationSchema).max(3),
});
export type HomeResponse = z.infer<typeof HomeResponseSchema>;
