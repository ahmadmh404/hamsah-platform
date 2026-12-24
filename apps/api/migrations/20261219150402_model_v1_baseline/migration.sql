CREATE TYPE "behavior" AS ENUM('refuse_share', 'hit', 'throw_toys', 'scream', 'refuse_food', 'cry_at_table', 'throw_or_play_with_food', 'stall_bedtime', 'cry_bedtime', 'leave_bed', 'refuse_to_stop', 'scream_on_leaving', 'refuse_instruction');--> statement-breakpoint
CREATE TYPE "check_in_how_it_went" AS ENUM('easier', 'about_the_same', 'harder', 'did_not_try');--> statement-breakpoint
CREATE TYPE "check_in_next_step" AS ENUM('same_guidance', 'new_situation', 'pause');--> statement-breakpoint
CREATE TYPE "check_in_what_you_used" AS ENUM('say_this', 'do_this', 'story_conversation', 'something_else');--> statement-breakpoint
CREATE TYPE "content_status" AS ENUM('draft', 'in_review', 'released');--> statement-breakpoint
CREATE TYPE "conversation_state" AS ENUM('intake_in_progress', 'safety_screening', 'redirected', 'fallback_no_template', 'guidance_ready', 'story_rendering', 'story_ready', 'story_failed', 'story_watched', 'checkin_due', 'closed');--> statement-breakpoint
CREATE TYPE "gender" AS ENUM('boy', 'girl');--> statement-breakpoint
CREATE TYPE "parent_reaction" AS ENUM('hit', 'threatened', 'yelled', 'blamed', 'ignored', 'gave_in', 'nothing_yet');--> statement-breakpoint
CREATE TYPE "reminder_channel" AS ENUM('local', 'none');--> statement-breakpoint
CREATE TYPE "safety_outcome" AS ENUM('passed', 'redirected');--> statement-breakpoint
CREATE TYPE "safety_signal" AS ENUM('someone_was_hurt', 'child_hurt_self', 'happens_very_often', 'developmental_regression', 'worried_about_safety', 'none');--> statement-breakpoint
CREATE TYPE "story_asset_status" AS ENUM('queued', 'rendering', 'ready', 'failed');--> statement-breakpoint
CREATE TYPE "support_category" AS ENUM('safety_concern', 'professional_support_suggested');--> statement-breakpoint
CREATE TYPE "support_contact_type" AS ENUM('phone', 'web');--> statement-breakpoint
CREATE TYPE "theme" AS ENUM('light', 'dark', 'system');--> statement-breakpoint
CREATE TYPE "trigger_context" AS ENUM('play', 'food', 'sleep', 'transition');--> statement-breakpoint
CREATE TABLE "check_ins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"conversation_id" uuid NOT NULL UNIQUE,
	"how_it_went" "check_in_how_it_went",
	"what_you_used" "check_in_what_you_used",
	"next_step" "check_in_next_step",
	"answered_at" timestamp with time zone,
	"dismissed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "check_ins_exactly_one_answer_check" CHECK (((("answered_at" IS NULL) <> ("dismissed_at" IS NULL)))),
	CONSTRAINT "check_ins_answer_values_check" CHECK (("answered_at" IS NULL AND "dismissed_at" IS NULL AND "how_it_went" IS NULL AND "what_you_used" IS NULL AND "next_step" IS NULL) OR ("answered_at" IS NOT NULL AND "dismissed_at" IS NULL AND "how_it_went" IS NOT NULL AND "what_you_used" IS NOT NULL AND "next_step" IS NOT NULL) OR ("dismissed_at" IS NOT NULL AND "answered_at" IS NULL AND "how_it_went" IS NULL AND "what_you_used" IS NULL AND "next_step" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "children" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"parent_id" uuid NOT NULL,
	"first_name" varchar(20),
	"age_years" smallint NOT NULL,
	"gender" "gender",
	"archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "children_age_years_check" CHECK ("age_years" IN (3, 4, 5))
);
--> statement-breakpoint
CREATE TABLE "content_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"age_min_months" integer NOT NULL,
	"age_max_months" integer NOT NULL,
	"situation_type" text NOT NULL,
	"version" integer NOT NULL,
	"status" "content_status" NOT NULL,
	"behavior" text NOT NULL,
	"context" text NOT NULL,
	"body" jsonb NOT NULL,
	"story_script" jsonb,
	"video_url" text,
	"video_duration_seconds" integer,
	"lint_passed" boolean DEFAULT false NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"released_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_entries_body_object_check" CHECK (jsonb_typeof("body") = 'object'),
	CONSTRAINT "content_entries_age_range_check" CHECK ("age_min_months" > 0 AND "age_max_months" >= "age_min_months"),
	CONSTRAINT "content_entries_version_check" CHECK ("version" > 0),
	CONSTRAINT "content_entries_video_duration_check" CHECK ("video_duration_seconds" IS NULL OR ("video_duration_seconds" >= 120 AND "video_duration_seconds" <= 240)),
	CONSTRAINT "content_entries_status_released_check" CHECK ("status" <> 'released' OR ("lint_passed" AND nullif(btrim("reviewed_by"), '') IS NOT NULL AND "reviewed_at" IS NOT NULL AND "released_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"child_id" uuid NOT NULL,
	"state" "conversation_state" NOT NULL,
	"trigger_context" "trigger_context",
	"behavior_type" "behavior",
	"parent_reactions" "parent_reaction"[] NOT NULL,
	"safety_signals" "safety_signal"[] NOT NULL,
	"age_at_situation" smallint,
	"gender_snapshot" "gender",
	"template_key" text,
	"template_version" integer,
	"guidance_snapshot" jsonb,
	"support_suggestion" boolean DEFAULT false NOT NULL,
	"safety_outcome" "safety_outcome",
	"reason_category" text,
	"watched_at" timestamp with time zone,
	"check_in_due_at" timestamp with time zone,
	"reminder_sent_at" timestamp with time zone,
	"snoozed_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "conversations_intake_snapshot_check" CHECK ("age_at_situation" IS NULL OR ("trigger_context" IS NOT NULL AND "behavior_type" IS NOT NULL AND cardinality("parent_reactions") > 0 AND cardinality("safety_signals") > 0)),
	CONSTRAINT "conversations_behavior_context_check" CHECK ("behavior_type" IS NULL OR ("trigger_context" = 'play' AND "behavior_type" IN ('refuse_share', 'hit', 'throw_toys', 'scream')) OR ("trigger_context" = 'food' AND "behavior_type" IN ('refuse_food', 'cry_at_table', 'throw_or_play_with_food')) OR ("trigger_context" = 'sleep' AND "behavior_type" IN ('stall_bedtime', 'cry_bedtime', 'leave_bed')) OR ("trigger_context" = 'transition' AND "behavior_type" IN ('refuse_to_stop', 'scream_on_leaving', 'refuse_instruction'))),
	CONSTRAINT "conversations_intake_arrays_nonempty_check" CHECK (cardinality("parent_reactions") > 0 AND cardinality("safety_signals") > 0),
	CONSTRAINT "conversations_parent_reactions_exclusive_check" CHECK ('nothing_yet' <> ALL("parent_reactions") OR cardinality("parent_reactions") = 1),
	CONSTRAINT "conversations_safety_signals_exclusive_check" CHECK ('none' <> ALL("safety_signals") OR cardinality("safety_signals") = 1),
	CONSTRAINT "conversations_safety_redirect_consistency_check" CHECK ("safety_outcome" IS DISTINCT FROM 'redirected' OR "state" = 'redirected'),
	CONSTRAINT "conversations_redirect_requires_safety_result_check" CHECK ("state" <> 'redirected' OR "safety_outcome" = 'redirected'),
	CONSTRAINT "conversations_age_band_check" CHECK ("age_at_situation" IS NULL OR "age_at_situation" IN (3, 4, 5)),
	CONSTRAINT "conversations_template_version_check" CHECK ("template_version" IS NULL OR "template_version" > 0),
	CONSTRAINT "conversations_safety_result_check" CHECK ("safety_outcome" IS NULL OR "state" <> 'safety_screening'),
	CONSTRAINT "conversations_watch_requires_story_check" CHECK ("watched_at" IS NULL OR "state" IN ('story_watched', 'checkin_due', 'closed')),
	CONSTRAINT "conversations_check_in_due_requires_deadline_check" CHECK ("state" <> 'checkin_due' OR "check_in_due_at" IS NOT NULL),
	CONSTRAINT "conversations_guidance_snapshot_null_check" CHECK (("state" NOT IN ('redirected', 'fallback_no_template') AND "safety_outcome" IS DISTINCT FROM 'redirected') OR "guidance_snapshot" IS NULL),
	CONSTRAINT "conversations_guidance_source_check" CHECK ("guidance_snapshot" IS NULL OR ("template_key" IS NOT NULL AND "template_version" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "gate_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"parent_id" uuid NOT NULL,
	"question" text NOT NULL,
	"answer_hash" text,
	"choices" text[],
	"is_active" boolean DEFAULT true NOT NULL,
	"expires_at" timestamp with time zone,
	"hold_started_at" timestamp with time zone,
	"consumed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "intake_drafts" (
	"child_id" uuid PRIMARY KEY,
	"payload" jsonb DEFAULT '{}' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "intake_drafts_payload_no_note_check" CHECK (jsonb_typeof("payload") = 'object' AND NOT ("payload" ? 'optionalNote'))
);
--> statement-breakpoint
CREATE TABLE "parent_gate_state" (
	"parent_id" uuid PRIMARY KEY,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"cooldown_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "parent_gate_state_failed_attempts_check" CHECK ("failed_attempts" >= 0)
);
--> statement-breakpoint
CREATE TABLE "parent_gate_tokens" (
	"jti" uuid PRIMARY KEY,
	"parent_id" uuid NOT NULL,
	"expires_at" timestamp with time zone,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"clerk_user_id" text NOT NULL UNIQUE,
	"email" text,
	"theme" "theme" DEFAULT 'system'::"theme" NOT NULL,
	"reminder_enabled" boolean DEFAULT true NOT NULL,
	"reminder_channel" "reminder_channel" DEFAULT 'local'::"reminder_channel" NOT NULL,
	"quiet_start" time DEFAULT '21:00' NOT NULL,
	"quiet_end" time DEFAULT '08:00' NOT NULL,
	"last_export_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "story_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"conversation_id" uuid NOT NULL UNIQUE,
	"status" "story_asset_status" NOT NULL,
	"mux_playback_id" text,
	"captions_url" text,
	"duration_seconds" integer,
	"is_placeholder" boolean DEFAULT true NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "story_assets_duration_seconds_check" CHECK ("duration_seconds" IS NULL OR ("duration_seconds" >= 120 AND "duration_seconds" <= 240)),
	CONSTRAINT "story_assets_attempts_check" CHECK ("attempts" >= 0)
);
--> statement-breakpoint
CREATE TABLE "support_resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"region_code" text,
	"category" "support_category" NOT NULL,
	"label_ar" text NOT NULL,
	"contact_type" "support_contact_type" NOT NULL,
	"value" text NOT NULL,
	"verified_by" text NOT NULL,
	"verified_at" timestamp with time zone NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "support_resources_verified_by_check" CHECK (length(btrim("verified_by")) > 0),
	CONSTRAINT "support_resources_label_check" CHECK (length(btrim("label_ar")) > 0),
	CONSTRAINT "support_resources_value_check" CHECK (length(btrim("value")) > 0)
);
--> statement-breakpoint
CREATE INDEX "children_parent_id_idx" ON "children" ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "content_entries_behavior_released_idx" ON "content_entries" ("behavior") WHERE "status" = 'released';--> statement-breakpoint
CREATE UNIQUE INDEX "content_entries_behavior_version_uniq" ON "content_entries" ("behavior","version");--> statement-breakpoint
CREATE INDEX "conversations_child_id_created_at_idx" ON "conversations" ("child_id","created_at");--> statement-breakpoint
CREATE INDEX "conversations_check_in_due_at_idx" ON "conversations" ("check_in_due_at") WHERE "state" NOT IN ('closed', 'redirected', 'fallback_no_template');--> statement-breakpoint
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_conversation_id_conversations_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "children" ADD CONSTRAINT "children_parent_id_parents_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_child_id_children_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "gate_challenges" ADD CONSTRAINT "gate_challenges_parent_id_parents_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "intake_drafts" ADD CONSTRAINT "intake_drafts_child_id_children_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "parent_gate_state" ADD CONSTRAINT "parent_gate_state_parent_id_parents_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "parent_gate_tokens" ADD CONSTRAINT "parent_gate_tokens_parent_id_parents_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "story_assets" ADD CONSTRAINT "story_assets_conversation_id_conversations_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;
