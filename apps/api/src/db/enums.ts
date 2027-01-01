import { pgEnum } from "drizzle-orm/pg-core";

export const themeEnum = pgEnum("theme", ["light", "dark", "system"]);

export const reminderChannelEnum = pgEnum("reminder_channel", [
  "local",
  "none",
]);

export const genderEnum = pgEnum("gender", ["boy", "girl"]);

export const triggerContextEnum = pgEnum("trigger_context", [
  "play",
  "food",
  "sleep",
  "transition",
]);

export const behaviorEnum = pgEnum("behavior", [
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

export const parentReactionEnum = pgEnum("parent_reaction", [
  "hit",
  "threatened",
  "yelled",
  "blamed",
  "ignored",
  "gave_in",
  "nothing_yet",
]);

export const safetySignalEnum = pgEnum("safety_signal", [
  "someone_was_hurt",
  "child_hurt_self",
  "happens_very_often",
  "developmental_regression",
  "worried_about_safety",
  "none",
]);

export const checkInHowItWentEnum = pgEnum("check_in_how_it_went", [
  "easier",
  "about_the_same",
  "harder",
  "did_not_try",
]);

export const checkInWhatYouUsedEnum = pgEnum("check_in_what_you_used", [
  "say_this",
  "do_this",
  "story_conversation",
  "something_else",
]);

export const checkInNextStepEnum = pgEnum("check_in_next_step", [
  "same_guidance",
  "new_situation",
  "pause",
]);

export const conversationStateEnum = pgEnum("conversation_state", [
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

export const contentStatusEnum = pgEnum("content_status", [
  "draft",
  "in_review",
  "released",
]);

export const safetyOutcomeEnum = pgEnum("safety_outcome", [
  "passed",
  "redirected",
]);

/** Closed set of reasons a conversation leaves the normal path (spec 0010). */
export const safetyReasonCategoryEnum = pgEnum("safety_reason_category", [
  "safety_concern",
  "professional_support_suggested",
  "age_out_of_scope",
  "template_unavailable",
]);

export const storyAssetStatusEnum = pgEnum("story_asset_status", [
  "queued",
  "rendering",
  "ready",
  "failed",
]);

export const supportCategoryEnum = pgEnum("support_category", [
  "safety_concern",
  "professional_support_suggested",
]);

export const supportContactTypeEnum = pgEnum("support_contact_type", [
  "phone",
  "web",
]);
