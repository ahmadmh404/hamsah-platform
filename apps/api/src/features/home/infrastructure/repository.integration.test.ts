import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ClerkUserId, HomeRepository } from "../application/home";
import { HomeChildNotFoundError } from "../application/home";
import { relations } from "../../../db/schema/relations";
import { createHomeRepository } from "./repository";

let pg: PGlite;
let repository: HomeRepository;

beforeAll(async () => {
  pg = new PGlite();
  const migration = await readFile(
    resolve(
      process.cwd(),
      "migrations/20261219150402_model_v1_baseline/migration.sql",
    ),
    "utf8",
  );
  await pg.exec(migration.replaceAll("--> statement-breakpoint", ""));
  const database = drizzle({ client: pg, relations } as never);
  repository = createHomeRepository(
    database as unknown as Parameters<typeof createHomeRepository>[0],
  );
}, 30000);

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

async function insertChild(parentId: string, firstName: string | null) {
  const result = await pg.query<{ id: string }>(
    "INSERT INTO children (parent_id, age_years, first_name) VALUES ($1, 4, $2) RETURNING id",
    [parentId, firstName],
  );
  const id = result.rows[0]?.id;
  if (!id) throw new Error("child insert failed");
  return id;
}

async function insertConversation(
  childId: string,
  overrides: {
    state?: string;
    triggerContext?: string;
    behaviorType?: string;
    createdAt?: string;
    checkInDueAt?: string | null;
    watchedAt?: string | null;
  } = {},
) {
  const result = await pg.query<{ id: string }>(
    `INSERT INTO conversations (child_id, state, trigger_context, behavior_type, parent_reactions, safety_signals, created_at, check_in_due_at, watched_at)
     VALUES ($1, $2, $3, $4, ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[], $5, $6, $7)
     RETURNING id`,
    [
      childId,
      overrides.state ?? "guidance_ready",
      overrides.triggerContext ?? "sleep",
      overrides.behaviorType ?? "stall_bedtime",
      overrides.createdAt ?? "2026-12-20T09:30:00.000Z",
      overrides.checkInDueAt ?? null,
      overrides.watchedAt ?? null,
    ],
  );
  const id = result.rows[0]?.id;
  if (!id) throw new Error("conversation insert failed");
  return id;
}

describe("HomeRepository", () => {
  it("idempotently ensures one parent and converges concurrent first requests", async () => {
    const first = await repository.ensureParentForClerkUser(
      asUser("clerk-home-a"),
    );
    const second = await repository.ensureParentForClerkUser(
      asUser("clerk-home-a"),
    );
    expect(second).toBe(first);

    const parents = await Promise.all(
      Array.from({ length: 8 }, () =>
        repository.ensureParentForClerkUser(asUser("clerk-home-concurrent")),
      ),
    );
    expect(new Set(parents).size).toBe(1);
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM parents WHERE clerk_user_id = $1",
      ["clerk-home-concurrent"],
    );
    expect(rows.rows[0]?.count).toBe(1);
  });

  it("returns first-run when the parent has no children", async () => {
    const parent = await repository.ensureParentForClerkUser(
      asUser("clerk-home-empty"),
    );
    const now = new Date("2026-12-20T10:00:00.000Z");
    expect(await repository.loadHome(parent, undefined, now)).toEqual({
      isFirstRun: true,
      selectedChildId: null,
      activeSituation: null,
      checkIn: null,
      recent: [],
    });
  });

  it("selects the requested owned child and rejects foreign or unknown child IDs", async () => {
    const owner = await repository.ensureParentForClerkUser(
      asUser("clerk-home-owner"),
    );
    const other = await repository.ensureParentForClerkUser(
      asUser("clerk-home-other"),
    );
    const first = await insertChild(owner, "Layla");
    const second = await insertChild(owner, "Adam");
    const foreign = await insertChild(other, "Nour");
    const now = new Date("2026-12-20T10:00:00.000Z");

    const defaultHome = await repository.loadHome(owner, undefined, now);
    expect(defaultHome.selectedChildId).toBe(first);

    const selectedHome = await repository.loadHome(owner, second as never, now);
    expect(selectedHome.selectedChildId).toBe(second);

    for (const requested of [foreign, "123e4567-e89b-42d3-a456-426614174999"]) {
      await expect(
        repository.loadHome(owner, requested as never, now),
      ).rejects.toBeInstanceOf(HomeChildNotFoundError);
    }
  });

  it("builds the active, due check-in, and recent cards for the selected child only", async () => {
    const owner = await repository.ensureParentForClerkUser(
      asUser("clerk-home-cards"),
    );
    const other = await repository.ensureParentForClerkUser(
      asUser("clerk-home-cards-other"),
    );
    const child = await insertChild(owner, "Layla");
    const otherChild = await insertChild(other, "Adam");

    const active = await insertConversation(child, {
      state: "story_ready",
      createdAt: "2026-12-20T09:00:00.000Z",
    });
    const dueCheckIn = await insertConversation(child, {
      state: "checkin_due",
      triggerContext: "food",
      behaviorType: "refuse_food",
      createdAt: "2026-12-18T09:00:00.000Z",
      checkInDueAt: "2026-12-20T09:00:00.000Z",
      watchedAt: "2026-12-13T09:00:00.000Z",
    });
    for (let index = 0; index < 4; index += 1) {
      await insertConversation(child, {
        state: "closed",
        createdAt: `2026-12-1${index}T09:00:00.000Z`,
      });
    }
    await insertConversation(otherChild, {
      state: "guidance_ready",
      createdAt: "2026-12-20T10:00:00.000Z",
    });

    const now = new Date("2026-12-20T10:00:00.000Z");
    const home = await repository.loadHome(owner, undefined, now);

    expect(home).toMatchObject({
      isFirstRun: false,
      selectedChildId: child,
      activeSituation: {
        conversationId: active,
        childFirstName: "Layla",
        triggerContext: "sleep",
        behaviorType: "stall_bedtime",
        state: "story_ready",
        storyStatus: null,
      },
      checkIn: {
        conversationId: dueCheckIn,
        childFirstName: "Layla",
        triggerContext: "food",
        dueAt: "2026-12-20T09:00:00.000Z",
      },
    });
    expect(home.recent).toHaveLength(3);
    expect(home.recent.every((row) => row.conversationId !== active)).toBe(
      true,
    );
    expect(home.recent.map((row) => row.createdAt)).toEqual([
      "2026-12-18T09:00:00.000Z",
      "2026-12-13T09:00:00.000Z",
      "2026-12-12T09:00:00.000Z",
    ]);
  });

  it("shows a due check-in without an active card and hides terminal check-ins", async () => {
    const owner = await repository.ensureParentForClerkUser(
      asUser("clerk-home-checkin"),
    );
    const child = await insertChild(owner, null);
    const conversation = await insertConversation(child, {
      state: "closed",
      checkInDueAt: "2026-12-20T09:00:00.000Z",
      watchedAt: "2026-12-13T09:00:00.000Z",
    });

    const now = new Date("2026-12-20T10:00:00.000Z");
    const pending = await repository.loadHome(owner, undefined, now);
    expect(pending.activeSituation).toBeNull();
    expect(pending.checkIn).toMatchObject({
      conversationId: conversation,
      childFirstName: null,
    });

    expect(
      (
        await repository.loadHome(
          owner,
          undefined,
          new Date("2026-12-20T08:59:59.000Z"),
        )
      ).checkIn,
    ).toBeNull();

    await pg.query(
      "INSERT INTO check_ins (conversation_id, dismissed_at) VALUES ($1, now())",
      [conversation],
    );
    expect(
      (await repository.loadHome(owner, undefined, now)).checkIn,
    ).toBeNull();
  });

  it("excludes redirected and fallback conversations from the active card", async () => {
    const owner = await repository.ensureParentForClerkUser(
      asUser("clerk-home-terminal"),
    );
    const child = await insertChild(owner, "Layla");
    await insertConversation(child, {
      state: "redirected",
      createdAt: "2026-12-19T10:00:00.000Z",
    });
    const fallback = await insertConversation(child, {
      state: "fallback_no_template",
      createdAt: "2026-12-18T10:00:00.000Z",
    });

    const home = await repository.loadHome(
      owner,
      undefined,
      new Date("2026-12-20T10:00:00.000Z"),
    );
    // Terminal states never populate the active card. They still exist as
    // prior situations, newest first, bounded to three rows.
    expect(home.activeSituation).toBeNull();
    expect(home.recent).toHaveLength(2);
    expect(home.recent[1]?.conversationId).toBe(fallback);
  });
});
