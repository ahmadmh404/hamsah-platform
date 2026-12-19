import {
  pgTable,
  uuid,
  text,
  timestamp,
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
import {
  themeEnum,
  reminderChannelEnum,
  genderEnum,
  situationStatusEnum,
  contentStatusEnum,
  safetyOutcomeEnum,
  storyAssetStatusEnum,
  supportCategoryEnum,
  supportContactTypeEnum,
} from "../enums";

export const parents = pgTable("parents", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  email: text("email"),
  theme: themeEnum("theme").default("system"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderChannel: reminderChannelEnum("reminder_channel").default("email"),
  quietStart: text("quiet_start").default("21:00"),
  quietEnd: text("quiet_end").default("08:00"),
  lastExportAt: timestamp("last_export_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const children = pgTable("children", {
  id: uuid("id").primaryKey().defaultRandom(),
  parentId: uuid("parent_id")
    .references(() => parents.id, { onDelete: "cascade" })
    .notNull(),
  firstName: varchar("first_name", { length: 20 }).notNull(),
  ageYears: smallint("age_years").notNull(),
  gender: genderEnum("gender").notNull(),
  archived: boolean("archived").default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const situations = pgTable("situations", {
  id: uuid("id").primaryKey().defaultRandom(),
  childId: uuid("child_id")
    .references(() => children.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: situationStatusEnum("status").default("active").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const guidanceSnapshots = pgTable("guidance_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  situationId: uuid("situation_id")
    .references(() => situations.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  targetBehavior: text("target_behavior").notNull(),
  whyItHappens: text("why_it_happens").notNull(),
  alternativeSentences: jsonb("alternative_sentences")
    .$type<string[]>()
    .notNull(),
  beforeActions: jsonb("before_actions").$type<string[]>().notNull(),
  afterActions: jsonb("after_actions").$type<string[]>().notNull(),
  reinforcement: text("reinforcement").notNull(),
  specialistSigns: jsonb("specialist_signs").$type<string[]>().notNull(),
  reviewedBy: text("reviewed_by").notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull(),
  version: integer("version").default(1).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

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

export const parentGateState = pgTable("parent_gate_state", {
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
});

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
    situationId: uuid("situation_id")
      .references(() => situations.id, { onDelete: "cascade" })
      .notNull(),
    parentId: uuid("parent_id")
      .references(() => parents.id, { onDelete: "cascade" })
      .notNull(),
    howItWent: text("how_it_went"),
    whatYouUsed: text("what_you_used"),
    nextStep: text("next_step"),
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
    body: jsonb("body").$type<string>().notNull(),
    storyScript: jsonb("story_script"),
    videoUrl: text("video_url"),
    videoDurationSeconds: integer("video_duration_seconds"),
    lintPassed: boolean("lint_passed").default(false).notNull(),
    reviewedBy: text("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    guidanceSnapshotId: uuid("guidance_snapshot_id").references(
      () => guidanceSnapshots.id,
      { onDelete: "set null" },
    ),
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
      "content_entries_status_released_check",
      sql`${t.status} <> 'released' OR (${t.lintPassed} AND ${t.reviewedBy} IS NOT NULL AND ${t.reviewedAt} IS NOT NULL)`,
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
    state: text("state").notNull(),
    triggerContext: text("trigger_context"),
    behaviorType: text("behavior_type"),
    parentReactions: text("parent_reactions")
      .$type<string[]>()
      .array()
      .notNull(),
    safetySignals: text("safety_signals").$type<string[]>().array().notNull(),
    ageAtSituation: smallint("age_at_situation"),
    genderSnapshot: text("gender_snapshot"),
    templateKey: text("template_key"),
    templateVersion: integer("template_version"),
    guidanceSnapshot: jsonb("guidance_snapshot"),
    supportSuggestion: boolean("support_suggestion").default(false).notNull(),
    safetyOutcome: safetyOutcomeEnum("safety_outcome"),
    reasonCategory: text("reason_category"),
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
    index("conversations_check_in_due_at_idx")
      .on(t.checkInDueAt)
      .where(
        sql`${t.state} NOT IN ('closed', 'redirected', 'fallback_no_template')`,
      ),
    check(
      "conversations_guidance_snapshot_null_check",
      sql`${t.state} NOT IN ('redirected', 'fallback_no_template') OR ${t.guidanceSnapshot} IS NULL`,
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
  ],
);

export const supportResources = pgTable("support_resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  regionCode: text("region_code"),
  category: supportCategoryEnum("category"),
  labelAr: text("label_ar"),
  contactType: supportContactTypeEnum("contact_type"),
  value: text("value"),
  verifiedBy: text("verified_by").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const intakeDrafts = pgTable("intake_drafts", {
  childId: uuid("child_id")
    .references(() => children.id, { onDelete: "cascade" })
    .notNull()
    .primaryKey(),
  payload: jsonb("payload").$type<{ enums: string[] }>(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
