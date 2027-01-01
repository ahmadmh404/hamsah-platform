import type { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { relations } from "../../../db/schema/relations";
import { applyAllMigrations } from "../../../db/schema/test-database";
import {
  childId,
  parentId,
  type ClerkUserId,
} from "../../home/application/home";
import {
  createIntakeService,
  createSubmitRateLimiter,
  IntakeChildNotFoundError,
  type ScreeningPort,
} from "../application/intake";
import { createIntakeRepository } from "./repository";

let pg: PGlite;
let db: Parameters<typeof createIntakeRepository>[0];

beforeAll(async () => {
  pg = await applyAllMigrations();
  db = drizzle({ client: pg, relations } as never) as unknown as Parameters<
    typeof createIntakeRepository
  >[0];
}, 30000);

afterEach(async () => {
  await pg.query("TRUNCATE parents CASCADE");
});

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

async function seedParentAndChild(clerkUser: string, firstName = "ليلى") {
  const parent = await pg.query<{ id: string }>(
    "INSERT INTO parents (clerk_user_id) VALUES ($1) RETURNING id",
    [clerkUser],
  );
  const parentIdValue = parent.rows[0]?.id;
  if (!parentIdValue) throw new Error("parent insert failed");
  const child = await pg.query<{ id: string }>(
    "INSERT INTO children (parent_id, first_name, age_years) VALUES ($1, $2, 4) RETURNING id",
    [parentIdValue, firstName],
  );
  const childIdValue = child.rows[0]?.id;
  if (!childIdValue) throw new Error("child insert failed");
  return { owner: parentId(parentIdValue), child: childId(childIdValue) };
}

function makeService() {
  const repository = createIntakeRepository(db);
  const screen = vi.fn().mockResolvedValue({ outcome: "passed" } as const);
  const clock = { now: () => new Date("2026-12-29T10:00:00.000Z") };
  const service = createIntakeService({
    repository,
    screening: { screen } as ScreeningPort,
    rateLimiter: createSubmitRateLimiter(clock),
    clock,
  });
  return { service, screen };
}

const submission = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

describe("intake repository integration", () => {
  it("upserts a draft, sanitizes it on read, and deletes it idempotently", async () => {
    const { owner, child } = await seedParentAndChild("clerk-intake-a");
    const { service } = makeService();
    const user = asUser("clerk-intake-a");

    expect(await service.readDraft(user, child)).toBeNull();

    await service.saveDraft(user, child, {
      ageAtSituation: 5,
      triggerContext: "sleep",
    });
    expect(await service.readDraft(user, child)).toEqual({
      ageAtSituation: 5,
      triggerContext: "sleep",
    });

    await service.saveDraft(user, child, {
      ageAtSituation: 5,
      triggerContext: "food",
      behaviorType: "refuse_food",
      parentReactions: ["hit", "yelled"],
    });
    expect(await service.readDraft(user, child)).toEqual({
      ageAtSituation: 5,
      triggerContext: "food",
      behaviorType: "refuse_food",
      parentReactions: ["hit", "yelled"],
    });

    // Inconsistent stored values (bypassing the API) are sanitized on read.
    await pg.query(
      "UPDATE intake_drafts SET payload = $1 WHERE child_id = $2",
      [
        JSON.stringify({
          ageAtSituation: 4,
          triggerContext: "food",
          behaviorType: "leave_bed",
          parentReactions: ["nothing_yet", "hit"],
          safetySignals: ["none", "someone_was_hurt"],
        }),
        child,
      ],
    );
    expect(await service.readDraft(user, child)).toEqual({
      ageAtSituation: 4,
      triggerContext: "food",
      parentReactions: ["nothing_yet"],
      safetySignals: ["none"],
    });

    await service.deleteDraft(user, child);
    expect(await service.readDraft(user, child)).toBeNull();
    await service.deleteDraft(user, child);
    expect(await service.readDraft(user, child)).toBeNull();
    void owner;
  });

  it("keeps drafts and children scoped to the owning parent", async () => {
    const alice = await seedParentAndChild("clerk-intake-alice");
    const bob = await seedParentAndChild("clerk-intake-bob");
    const aliceService = makeService().service;
    const bobService = makeService().service;

    await aliceService.saveDraft(asUser("clerk-intake-alice"), alice.child, {
      triggerContext: "play",
    });

    await expect(
      bobService.readDraft(asUser("clerk-intake-bob"), alice.child),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);
    await expect(
      bobService.saveDraft(asUser("clerk-intake-bob"), alice.child, {
        triggerContext: "play",
      }),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);
    await expect(
      bobService.deleteDraft(asUser("clerk-intake-bob"), alice.child),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);
    await expect(
      bobService.submit(
        asUser("clerk-intake-bob"),
        alice.child,
        submission,
        null,
      ),
    ).rejects.toBeInstanceOf(IntakeChildNotFoundError);

    expect(
      await aliceService.readDraft(asUser("clerk-intake-alice"), alice.child),
    ).toEqual({ triggerContext: "play" });
    void bob;
  });

  it("returns not found for an unknown or deleted child", async () => {
    const { child } = await seedParentAndChild("clerk-intake-deleted");
    const { service } = makeService();
    const user = asUser("clerk-intake-deleted");
    await service.saveDraft(user, child, { triggerContext: "play" });
    await pg.query("DELETE FROM children WHERE id = $1", [child]);
    await expect(service.readDraft(user, child)).rejects.toBeInstanceOf(
      IntakeChildNotFoundError,
    );
  });

  it("submits in one transaction: conversation row, draft removed, note absent", async () => {
    const { child } = await seedParentAndChild("clerk-intake-submit");
    const { service, screen } = makeService();
    const user = asUser("clerk-intake-submit");

    await service.saveDraft(user, child, submission);
    const note = "ملاحظة خاصة جدا";
    const result = await service.submit(user, child, submission, note);

    expect(screen).toHaveBeenCalledWith({ ...submission, optionalNote: note });

    const conversation = await pg.query<{
      id: string;
      state: string;
      trigger_context: string;
      behavior_type: string;
      parent_reactions: string[];
      safety_signals: string[];
      age_at_situation: number;
      safety_outcome: string;
      template_key: string | null;
      guidance_snapshot: unknown;
    }>("SELECT * FROM conversations WHERE id = $1", [result.conversationId]);
    expect(conversation.rows[0]).toMatchObject({
      state: "safety_screening",
      trigger_context: "sleep",
      behavior_type: "stall_bedtime",
      parent_reactions: "{yelled}",
      safety_signals: "{none}",
      age_at_situation: 4,
      safety_outcome: "passed",
      template_key: null,
      guidance_snapshot: null,
    });

    const drafts = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM intake_drafts WHERE child_id = $1",
      [child],
    );
    expect(drafts.rows[0]?.count).toBe(0);

    const allRows = await pg.query<{ dump: string }>(
      "SELECT row_to_json(c)::text AS dump FROM conversations c WHERE c.id = $1",
      [result.conversationId],
    );
    expect(allRows.rows[0]?.dump).not.toContain(note);
  });

  it("rolls back the conversation insert when the draft delete fails, keeping the draft", async () => {
    const { child } = await seedParentAndChild("clerk-intake-rollback");
    const { service } = makeService();
    const user = asUser("clerk-intake-rollback");
    await service.saveDraft(user, child, submission);

    await pg.exec(
      "CREATE OR REPLACE FUNCTION fail_draft_delete() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'boom'; END; $$ LANGUAGE plpgsql;",
    );
    await pg.exec(
      "CREATE TRIGGER fail_draft_delete_trigger BEFORE DELETE ON intake_drafts FOR EACH ROW EXECUTE FUNCTION fail_draft_delete();",
    );
    try {
      await expect(
        service.submit(user, child, submission, null),
      ).rejects.toThrow();
    } finally {
      await pg.exec(
        "DROP TRIGGER IF EXISTS fail_draft_delete_trigger ON intake_drafts; DROP FUNCTION IF EXISTS fail_draft_delete();",
      );
    }

    const conversations = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM conversations WHERE child_id = $1",
      [child],
    );
    expect(conversations.rows[0]?.count).toBe(0);
    expect(await service.readDraft(user, child)).toEqual(submission);
  });

  it("keeps the database note check in place", async () => {
    const { child } = await seedParentAndChild("clerk-intake-note");
    await expect(
      pg.query(
        "INSERT INTO intake_drafts (child_id, payload) VALUES ($1, $2)",
        [child, JSON.stringify({ optionalNote: "private" })],
      ),
    ).rejects.toThrow();
  });
});
