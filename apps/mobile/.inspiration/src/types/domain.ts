export type AgeBand = 3 | 4 | 5;

export type TriggerContext = "play" | "food" | "sleep" | "transition";

export type BehaviorType =
  | "refuse_share"
  | "hit"
  | "throw_toys"
  | "scream"
  | "refuse_food"
  | "cry_at_table"
  | "throw_or_play_with_food"
  | "stall_bedtime"
  | "cry_bedtime"
  | "leave_bed"
  | "refuse_to_stop"
  | "scream_on_leaving"
  | "refuse_instruction";

export type ConversationState =
  | "intake_in_progress"
  | "safety_screening"
  | "redirected"
  | "fallback_no_template"
  | "guidance_ready"
  | "story_rendering"
  | "story_ready"
  | "story_failed"
  | "story_watched"
  | "checkin_due"
  | "closed";

export type StoryStatus = "queued" | "rendering" | "ready" | "failed";

export type ISODateString = string;

export interface ChildSummary {
  readonly childId: string;
  readonly firstName: string;
  readonly ageBand: AgeBand;
}
