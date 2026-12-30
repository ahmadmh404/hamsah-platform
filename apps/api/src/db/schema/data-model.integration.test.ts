import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyAllMigrations } from "./test-database";

let database: PGlite;

beforeAll(async () => {
  database = await applyAllMigrations();
});

afterAll(async () => {
  await database.close();
});

describe("v1 PostgreSQL baseline migration", () => {
  it("applies to an empty PostgreSQL-compatible database", async () => {
    const result = await database.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name",
    );
    expect(result.rows.map(({ table_name }) => table_name)).toEqual([
      "check_ins",
      "children",
      "content_entries",
      "conversations",
      "gate_challenges",
      "intake_drafts",
      "parent_gate_state",
      "parent_gate_tokens",
      "parents",
      "story_assets",
      "support_resources",
    ]);
  });

  it("enforces supported child ages and cascade ownership", async () => {
    const parent = await database.query<{ id: string }>(
      "INSERT INTO parents (clerk_user_id) VALUES ('parent-a') RETURNING id",
    );
    const parentId = parent.rows[0]?.id;
    expect(parentId).toBeDefined();

    await expect(
      database.query(
        "INSERT INTO children (parent_id, age_years) VALUES ($1, 6)",
        [parentId],
      ),
    ).rejects.toThrow();

    const child = await database.query<{ id: string }>(
      "INSERT INTO children (parent_id, age_years) VALUES ($1, 4) RETURNING id",
      [parentId],
    );
    await database.query("DELETE FROM parents WHERE id = $1", [parentId]);
    const remainingChildren = await database.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM children WHERE id = $1",
      [child.rows[0]?.id],
    );
    expect(remainingChildren.rows[0]?.count).toBe(0);
  });

  it("rejects notes, unsafe guidance on redirects, and invalid released content", async () => {
    await expect(
      database.query(
        'INSERT INTO intake_drafts (child_id, payload) VALUES (gen_random_uuid(), \'{"optionalNote":"private"}\')',
      ),
    ).rejects.toThrow();

    const parent = await database.query<{ id: string }>(
      "INSERT INTO parents (clerk_user_id) VALUES ('parent-b') RETURNING id",
    );
    const child = await database.query<{ id: string }>(
      "INSERT INTO children (parent_id, age_years) VALUES ($1, 3) RETURNING id",
      [parent.rows[0]?.id],
    );
    await expect(
      database.query(
        "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals, guidance_snapshot) VALUES ($1, 'redirected', ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[], '{\"advice\":\"hidden\"}')",
        [child.rows[0]?.id],
      ),
    ).rejects.toThrow();

    await expect(
      database.query(
        "INSERT INTO content_entries (slug, title, age_min_months, age_max_months, situation_type, version, status, behavior, context, body, lint_passed, reviewed_by, reviewed_at) VALUES ('unreviewed', 'Unreviewed', 36, 60, 'play', 1, 'released', 'hit', 'play', '{}', false, 'Reviewer', now())",
      ),
    ).rejects.toThrow();
  });

  it("relaxes safety outcomes only for a passed screening at the screening handoff state", async () => {
    const parent = await database.query<{ id: string }>(
      "INSERT INTO parents (clerk_user_id) VALUES ('parent-c') RETURNING id",
    );
    const child = await database.query<{ id: string }>(
      "INSERT INTO children (parent_id, age_years) VALUES ($1, 3) RETURNING id",
      [parent.rows[0]?.id],
    );
    const childId = child.rows[0]?.id;

    const passedAtScreening = await database.query<{ id: string }>(
      "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals, safety_outcome) VALUES ($1, 'safety_screening', ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[], 'passed') RETURNING id",
      [childId],
    );
    expect(passedAtScreening.rows[0]?.id).toBeDefined();

    await expect(
      database.query(
        "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals, safety_outcome) VALUES ($1, 'safety_screening', ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[], 'redirected')",
        [childId],
      ),
    ).rejects.toThrow();

    const passedAfterScreening = await database.query<{ id: string }>(
      "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals, safety_outcome) VALUES ($1, 'guidance_ready', ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[], 'passed') RETURNING id",
      [childId],
    );
    expect(passedAfterScreening.rows[0]?.id).toBeDefined();
  });
});
