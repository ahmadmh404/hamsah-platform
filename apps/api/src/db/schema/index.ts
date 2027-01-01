import {
  pgTable,
  uuid,
  text,
  timestamp,
  time,
  boolean,
  integer,
  jsonb,
  varchar,
  smallint,
  uniqueIndex,
  check,
  index,
} from "drizzle-orm/pg-core";
import { sql, eq } from "drizzle-orm";
import type { IntakeDraftPayload } from "./intake-draft-payload";
import {
  themeEnum,
  reminderChannelEnum,
  genderEnum,
  contentStatusEnum,
  safetyOutcomeEnum,
  safetyReasonCategoryEnum,
  storyAssetStatusEnum,
  supportCategoryEnum,
  supportContactTypeEnum,
  conversationStateEnum,
  triggerContextEnum,
  behaviorEnum,
  parentReactionEnum,
  safetySignalEnum,
  checkInHowItWentEnum,
  checkInWhatYouUsedEnum,
  checkInNextStepEnum,
} from "../enums";

export * from "../enums";

export const parents = pgTable("parents", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  email: text("email"),
  theme: themeEnum("theme").default("system").notNull(),
  reminderEnabled: boolean("reminder_enabled").default(true).notNull(),
  reminderChannel: reminderChannelEnum("reminder_channel")
    .default("local")
    .notNull(),
  quietStart: time("quiet_start").default("21:00").notNull(),
  quietEnd: time("quiet_end").default("08:00").notNull(),
  lastExportAt: timestamp("last_export_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const children = pgTable(
  "children",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentId: uuid("parent_id")
      .references(() => parents.id, { onDelete: "cascade" })
      .notNull(),
    firstName: varchar("first_name", { length: 20 }),
    ageYears: smallint("age_years").notNull(),
    gender: genderEnum("gender"),
    archived: boolean("archived").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("children_parent_id_idx").on(t.parentId),
    check("children_age_years_check", sql`${t.ageYears} IN (3, 4, 5)`),
  ],
);

export const gateChallenges = pgTable("gate_challenges", {
  id: uuid("id").primaryKey().defaultRandom(),
  parentId: uuid("parent_id")
    .references(() => parents.id, { onDelete: "cascade" })
    .notNull(),
  question: text("question").notNull(),
  answerHash: text("answer_hash"),
  choices: text("choices").$type<string[]>().array(),
  isActive: boolean("is_active").default(true).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  holdStartedAt: timestamp("hold_started_at", { withTimezone: true }),
  consumed: boolean("consumed").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const parentGateState = pgTable(
  "parent_gate_state",
  {
    parentId: uuid("parent_id")
      .references(() => parents.id, { onDelete: "cascade" })
      .notNull()
      .primaryKey(),
    failedAttempts: integer("failed_attempts").default(0).notNull(),
    cooldownUntil: timestamp("cooldown_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "parent_gate_state_failed_attempts_check",
      sql`${t.failedAttempts} >= 0`,
    ),
  ],
);

export const parentGateTokens = pgTable("parent_gate_tokens", {
  jti: uuid("jti").primaryKey(),
  parentId: uuid("parent_id")
    .references(() => parents.id, { onDelete: "cascade" })
    .notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const checkIns = pgTable(
  "check_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .references(() => conversations.id, { onDelete: "cascade" })
      .notNull()
      .unique(),
    howItWent: checkInHowItWentEnum("how_it_went"),
    whatYouUsed: checkInWhatYouUsedEnum("what_you_used"),
    nextStep: checkInNextStepEnum("next_step"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    dismissedAt: timestamp("dismissed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "check_ins_exactly_one_answer_check",
      sql`(((${t.answeredAt} IS NULL) <> (${t.dismissedAt} IS NULL)))`,
    ),
    check(
      "check_ins_answer_values_check",
      sql`(${t.answeredAt} IS NULL AND ${t.dismissedAt} IS NULL AND ${t.howItWent} IS NULL AND ${t.whatYouUsed} IS NULL AND ${t.nextStep} IS NULL) OR (${t.answeredAt} IS NOT NULL AND ${t.dismissedAt} IS NULL AND ${t.howItWent} IS NOT NULL AND ${t.whatYouUsed} IS NOT NULL AND ${t.nextStep} IS NOT NULL) OR (${t.dismissedAt} IS NOT NULL AND ${t.answeredAt} IS NULL AND ${t.howItWent} IS NULL AND ${t.whatYouUsed} IS NULL AND ${t.nextStep} IS NULL)`,
    ),
  ],
);

export const contentEntries = pgTable(
  "content_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    ageMinMonths: integer("age_min_months").notNull(),
    ageMaxMonths: integer("age_max_months").notNull(),
    situationType: text("situation_type").notNull(),
    version: integer("version").notNull(),
    status: contentStatusEnum("status").notNull(),
    behavior: text("behavior").notNull(),
    context: text("context").notNull(),
    body: jsonb("body").$type<Record<string, unknown>>().notNull(),
    storyScript: jsonb("story_script"),
    videoUrl: text("video_url"),
    videoDurationSeconds: integer("video_duration_seconds"),
    lintPassed: boolean("lint_passed").default(false).notNull(),
    reviewedBy: text("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("content_entries_behavior_released_idx")
      .on(t.behavior)
      .where(eq(t.status, "released")),
    uniqueIndex("content_entries_behavior_version_uniq").on(
      t.behavior,
      t.version,
    ),
    check(
      "content_entries_body_object_check",
      sql`jsonb_typeof(${t.body}) = 'object'`,
    ),
    check(
      "content_entries_age_range_check",
      sql`${t.ageMinMonths} > 0 AND ${t.ageMaxMonths} >= ${t.ageMinMonths}`,
    ),
    check("content_entries_version_check", sql`${t.version} > 0`),
    check(
      "content_entries_video_duration_check",
      sql`${t.videoDurationSeconds} IS NULL OR (${t.videoDurationSeconds} >= 120 AND ${t.videoDurationSeconds} <= 240)`,
    ),
    check(
      "content_entries_status_released_check",
      sql`${t.status} <> 'released' OR (${t.lintPassed} AND nullif(btrim(${t.reviewedBy}), '') IS NOT NULL AND ${t.reviewedAt} IS NOT NULL AND ${t.releasedAt} IS NOT NULL)`,
    ),
  ],
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    childId: uuid("child_id")
      .references(() => children.id, { onDelete: "cascade" })
      .notNull(),
    state: conversationStateEnum("state").notNull(),
    triggerContext: triggerContextEnum("trigger_context"),
    behaviorType: behaviorEnum("behavior_type"),
    parentReactions: parentReactionEnum("parent_reactions").array().notNull(),
    safetySignals: safetySignalEnum("safety_signals").array().notNull(),
    ageAtSituation: smallint("age_at_situation"),
    genderSnapshot: genderEnum("gender_snapshot"),
    templateKey: text("template_key"),
    templateVersion: integer("template_version"),
    guidanceSnapshot:
      jsonb("guidance_snapshot").$type<Record<string, unknown>>(),
    supportSuggestion: boolean("support_suggestion").default(false).notNull(),
    safetyOutcome: safetyOutcomeEnum("safety_outcome"),
    reasonCategory: safetyReasonCategoryEnum("reason_category"),
    watchedAt: timestamp("watched_at", { withTimezone: true }),
    checkInDueAt: timestamp("check_in_due_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    snoozedUntil: timestamp("snoozed_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("conversations_child_id_created_at_idx").on(t.childId, t.createdAt),
    check(
      "conversations_intake_snapshot_check",
      sql`${t.ageAtSituation} IS NULL OR (${t.triggerContext} IS NOT NULL AND ${t.behaviorType} IS NOT NULL AND cardinality(${t.parentReactions}) > 0 AND cardinality(${t.safetySignals}) > 0)`,
    ),
    check(
      "conversations_behavior_context_check",
      sql`${t.behaviorType} IS NULL OR (${t.triggerContext} = 'play' AND ${t.behaviorType} IN ('refuse_share', 'hit', 'throw_toys', 'scream')) OR (${t.triggerContext} = 'food' AND ${t.behaviorType} IN ('refuse_food', 'cry_at_table', 'throw_or_play_with_food')) OR (${t.triggerContext} = 'sleep' AND ${t.behaviorType} IN ('stall_bedtime', 'cry_bedtime', 'leave_bed')) OR (${t.triggerContext} = 'transition' AND ${t.behaviorType} IN ('refuse_to_stop', 'scream_on_leaving', 'refuse_instruction'))`,
    ),
    check(
      "conversations_intake_arrays_nonempty_check",
      sql`cardinality(${t.parentReactions}) > 0 AND cardinality(${t.safetySignals}) > 0`,
    ),
    check(
      "conversations_parent_reactions_exclusive_check",
      sql`'nothing_yet' <> ALL(${t.parentReactions}) OR cardinality(${t.parentReactions}) = 1`,
    ),
    check(
      "conversations_safety_signals_exclusive_check",
      sql`'none' <> ALL(${t.safetySignals}) OR cardinality(${t.safetySignals}) = 1`,
    ),
    check(
      "conversations_safety_redirect_consistency_check",
      sql`${t.safetyOutcome} IS DISTINCT FROM 'redirected' OR ${t.state} = 'redirected'`,
    ),
    check(
      "conversations_redirect_requires_safety_result_check",
      sql`${t.state} <> 'redirected' OR ${t.safetyOutcome} = 'redirected'`,
    ),
    check(
      "conversations_age_band_check",
      sql`${t.ageAtSituation} IS NULL OR ${t.ageAtSituation} IN (3, 4, 5)`,
    ),
    check(
      "conversations_template_version_check",
      sql`${t.templateVersion} IS NULL OR ${t.templateVersion} > 0`,
    ),
    // Feature 7 records a passed screening result at submit while the
    // conversation waits at the safety screening handoff state; feature 8
    // keeps or narrows this pair when it owns post screening states.
    check(
      "conversations_safety_result_check",
      sql`${t.safetyOutcome} IS NULL OR (${t.state} = 'safety_screening' AND ${t.safetyOutcome} = 'passed') OR (${t.state} <> 'safety_screening')`,
    ),
    check(
      "conversations_watch_requires_story_check",
      sql`${t.watchedAt} IS NULL OR ${t.state} IN ('story_watched', 'checkin_due', 'closed')`,
    ),
    check(
      "conversations_check_in_due_requires_deadline_check",
      sql`${t.state} <> 'checkin_due' OR ${t.checkInDueAt} IS NOT NULL`,
    ),
    index("conversations_check_in_due_at_idx")
      .on(t.checkInDueAt)
      .where(
        sql`${t.state} NOT IN ('closed', 'redirected', 'fallback_no_template')`,
      ),
    check(
      "conversations_guidance_snapshot_null_check",
      sql`(${t.state} NOT IN ('redirected', 'fallback_no_template') AND ${t.safetyOutcome} IS DISTINCT FROM 'redirected') OR ${t.guidanceSnapshot} IS NULL`,
    ),
    check(
      "conversations_guidance_source_check",
      sql`${t.guidanceSnapshot} IS NULL OR (${t.templateKey} IS NOT NULL AND ${t.templateVersion} IS NOT NULL)`,
    ),
  ],
);

export const storyAssets = pgTable(
  "story_assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .references(() => conversations.id, { onDelete: "cascade" })
      .notNull()
      .unique(),
    status: storyAssetStatusEnum("status").notNull(),
    muxPlaybackId: text("mux_playback_id"),
    captionsUrl: text("captions_url"),
    durationSeconds: integer("duration_seconds"),
    isPlaceholder: boolean("is_placeholder").default(true).notNull(),
    attempts: integer("attempts").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "story_assets_duration_seconds_check",
      sql`${t.durationSeconds} IS NULL OR (${t.durationSeconds} >= 120 AND ${t.durationSeconds} <= 240)`,
    ),
    check("story_assets_attempts_check", sql`${t.attempts} >= 0`),
  ],
);

export const supportResources = pgTable(
  "support_resources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    regionCode: text("region_code"),
    category: supportCategoryEnum("category").notNull(),
    labelAr: text("label_ar").notNull(),
    contactType: supportContactTypeEnum("contact_type").notNull(),
    value: text("value").notNull(),
    verifiedBy: text("verified_by").notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull(),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "support_resources_verified_by_check",
      sql`length(btrim(${t.verifiedBy})) > 0`,
    ),
    check(
      "support_resources_label_check",
      sql`length(btrim(${t.labelAr})) > 0`,
    ),
    check("support_resources_value_check", sql`length(btrim(${t.value})) > 0`),
  ],
);

export const intakeDrafts = pgTable(
  "intake_drafts",
  {
    childId: uuid("child_id")
      .references(() => children.id, { onDelete: "cascade" })
      .notNull()
      .primaryKey(),
    payload: jsonb("payload")
      .$type<IntakeDraftPayload>()
      .default(sql`'{}'::jsonb`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "intake_drafts_payload_no_note_check",
      sql`jsonb_typeof(${t.payload}) = 'object' AND NOT (${t.payload} ? 'optionalNote')`,
    ),
  ],
);
