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

export type ParentReaction =
  | "hit"
  | "threatened"
  | "yelled"
  | "blamed"
  | "ignored"
  | "gave_in"
  | "nothing_yet";

export type SafetySignal =
  | "someone_was_hurt"
  | "child_hurt_self"
  | "happens_very_often"
  | "developmental_regression"
  | "worried_about_safety"
  | "none";
