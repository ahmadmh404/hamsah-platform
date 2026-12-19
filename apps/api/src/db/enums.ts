import { pgEnum } from "drizzle-orm/pg-core";

export const themeEnum = pgEnum("theme", ["light", "dark", "system"]);

export const reminderChannelEnum = pgEnum("reminder_channel", [
  "push",
  "email",
  "none",
]);

export const genderEnum = pgEnum("gender", ["boy", "girl"]);

export const situationStatusEnum = pgEnum("situation_status", [
  "active",
  "completed",
  "archived",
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
