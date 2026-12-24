import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import {
  checkIns,
  children,
  contentEntries,
  conversations,
  intakeDrafts,
  parents,
  supportResources,
} from "./index";

function constraintNames(
  table: Parameters<typeof getTableConfig>[0],
): string[] {
  return getTableConfig(table).checks.map(({ name }) => name);
}

describe("v1 data model invariants", () => {
  it("constrains child age to the supported bands and indexes parent ownership", () => {
    const config = getTableConfig(children);
    expect(config.checks.map(({ name }) => name)).toContain(
      "children_age_years_check",
    );
    expect(config.indexes.map(({ config: index }) => index.name)).toContain(
      "children_parent_id_idx",
    );
  });

  it("stores a single-parent conversation relation for each check-in", () => {
    const config = getTableConfig(checkIns);
    expect(config.columns.map(({ name }) => name)).toContain("conversation_id");
    expect(config.columns.map(({ name }) => name)).not.toContain("parent_id");
    expect(config.columns.map(({ name }) => name)).not.toContain(
      "situation_id",
    );
    expect(
      config.columns.find(({ name }) => name === "conversation_id")?.isUnique,
    ).toBe(true);
    expect(constraintNames(checkIns)).toContain(
      "check_ins_exactly_one_answer_check",
    );
  });

  it("uses reviewed object-shaped content with a release timestamp", () => {
    const config = getTableConfig(contentEntries);
    expect(config.columns.find(({ name }) => name === "body")?.dataType).toBe(
      "object json",
    );
    expect(config.checks.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        "content_entries_body_object_check",
        "content_entries_status_released_check",
        "content_entries_age_range_check",
      ]),
    );
    expect(constraintNames(contentEntries)).toContain(
      "content_entries_status_released_check",
    );
  });

  it("stores selections-only intake drafts, without an optional note field", () => {
    const config = getTableConfig(intakeDrafts);
    expect(config.checks.map(({ name }) => name)).toContain(
      "intake_drafts_payload_no_note_check",
    );
    expect(config.columns.map(({ name }) => name)).not.toContain(
      "optional_note",
    );
    expect(constraintNames(intakeDrafts)).toContain(
      "intake_drafts_payload_no_note_check",
    );
  });

  it("uses local-only reminders and time-of-day quiet hours", () => {
    const config = getTableConfig(parents);
    const channelColumn = config.columns.find(
      ({ name }) => name === "reminder_channel",
    );
    expect(channelColumn?.default).toBe("local");
    expect(channelColumn?.notNull).toBe(true);
    expect(
      config.columns.find(({ name }) => name === "quiet_start")?.dataType,
    ).toBe("string time");
  });

  it("requires verified, non-empty support-resource details", () => {
    const config = getTableConfig(supportResources);
    expect(
      config.columns.find(({ name }) => name === "category")?.notNull,
    ).toBe(true);
    expect(config.checks.map(({ name }) => name)).toContain(
      "support_resources_value_check",
    );
  });

  it("enforces critical rules for conversation intake and safety", () => {
    const config = getTableConfig(conversations);
    expect(config.checks.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        "conversations_guidance_snapshot_null_check",
        "conversations_intake_arrays_nonempty_check",
        "conversations_safety_signals_exclusive_check",
        "conversations_behavior_context_check",
        "conversations_redirect_requires_safety_result_check",
      ]),
    );
    expect(constraintNames(conversations)).toContain(
      "conversations_guidance_snapshot_null_check",
    );
    expect(constraintNames(conversations)).toContain(
      "conversations_redirect_requires_safety_result_check",
    );
  });
});
