import type { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { relations } from "../../../db/schema/relations";
import { applyAllMigrations } from "../../../db/schema/test-database";
import {
  clerkUserId,
  parentId,
  type ClerkUserId,
} from "../../home/application/home";
import {
  createIntakeService,
  createSubmitRateLimiter,
  type ScreeningPort,
} from "../../intake/application/intake";
import { createIntakeRepository } from "../../intake/infrastructure/repository";
import {
  createSafetyService,
  type SafetyRepository,
} from "../application/safety";
import { createSafetyRepository } from "./repository";

let pg: PGlite;
let db: Parameters<typeof createSafetyRepository>[0];

beforeAll(async () => {
  pg = await applyAllMigrations();
  db = drizzle({ client: pg, relations } as never) as unknown as Parameters<
    typeof createSafetyRepository
  >[0];
}, 30000);

afterEach(async () => {
  await pg.query("TRUNCATE parents CASCADE");
  await pg.query("DELETE FROM support_resources");
});

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

async function seedParentAndChild(clerkUser: string) {
  const parent = await pg.query<{ id: string }>(
    "INSERT INTO parents (clerk_user_id) VALUES ($1) RETURNING id",
    [clerkUser],
  );
  const ownerId = parent.rows[0]?.id as string;
  const child = await pg.query<{ id: string }>(
    "INSERT INTO children (parent_id, first_name, age_years) VALUES ($1, $2, 4) RETURNING id",
    [ownerId, "ليلى"],
  );
  const childIdValue = child.rows[0]?.id as string;
  return { ownerId, childId: childIdValue };
}

const submission = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

function makeIntake(screening: ScreeningPort) {
  const clock = { now: () => new Date("2026-12-30T10:00:00.000Z") };
  return createIntakeService({
    repository: createIntakeRepository(db),
    screening,
    rateLimiter: createSubmitRateLimiter(clock),
    clock,
  });
}

const safetyService = () =>
  createSafetyService({ repository: createSafetyRepository(db) });

describe("safety repository integration", () => {
  it("writes a redirected conversation with its reason category (AC-1, AC-5)", async () => {
    const { childId } = await seedParentAndChild("clerk-safety-redirect");
    const intake = makeIntake({
      screen: async () => ({
        outcome: "redirected",
        reasonCategory: "safety_concern",
      }),
    });
    const result = await intake.submit(
      asUser("clerk-safety-redirect"),
      childId as never,
      submission,
      "كدمات",
    );
    const row = await pg.query<{
      state: string;
      safety_outcome: string;
      reason_category: string;
    }>(
      "SELECT state, safety_outcome, reason_category FROM conversations WHERE id = $1",
      [result.conversationId],
    );
    expect(row.rows[0]).toEqual({
      state: "redirected",
      safety_outcome: "redirected",
      reason_category: "safety_concern",
    });

    const read = await safetyService().readSafety(
      asUser("clerk-safety-redirect"),
      result.conversationId as never,
    );
    expect(read.reasonCategory).toBe("safety_concern");
    expect(read.canEditAnswers).toBe(true);
  });

  it("writes a passed conversation at safety_screening with no reason (AC-5, AC-18)", async () => {
    const { childId } = await seedParentAndChild("clerk-safety-passed");
    const intake = makeIntake({ screen: async () => ({ outcome: "passed" }) });
    const result = await intake.submit(
      asUser("clerk-safety-passed"),
      childId as never,
      submission,
      null,
    );
    const row = await pg.query<{
      state: string;
      safety_outcome: string;
      reason_category: string | null;
      guidance_snapshot: unknown;
    }>(
      "SELECT state, safety_outcome, reason_category, guidance_snapshot FROM conversations WHERE id = $1",
      [result.conversationId],
    );
    expect(row.rows[0]).toEqual({
      state: "safety_screening",
      safety_outcome: "passed",
      reason_category: null,
      guidance_snapshot: null,
    });
    const read = await safetyService().readSafety(
      asUser("clerk-safety-passed"),
      result.conversationId as never,
    );
    expect(read).toMatchObject({
      safetyOutcome: "passed",
      reasonCategory: null,
      messageTemplateId: null,
      resources: [],
    });
  });

  it("rejects a reason category outside the enum at the database (AC-6, AC-7)", async () => {
    const { childId } = await seedParentAndChild("clerk-safety-enum");
    await expect(
      pg.query(
        "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals, safety_outcome, reason_category) VALUES ($1, 'redirected', '{yelled}', '{none}', 'redirected', $2)",
        [childId, "not_a_category"],
      ),
    ).rejects.toThrow();
  });

  it("returns only active and verified support resources, mapped to the contract (AC-10)", async () => {
    await pg.query(
      "INSERT INTO support_resources (region_code, category, label_ar, contact_type, value, verified_by, verified_at, active) VALUES ('SY','safety_concern','خط المساعدة','phone','12345','reviewer', now(), true), ('SY','safety_concern','غير مفعل','phone','99999','reviewer', now(), false)",
    );
    const repo: SafetyRepository = createSafetyRepository(db);
    const resources = await repo.listActiveResources();
    expect(resources).toEqual([
      {
        id: expect.any(String),
        label: "خط المساعدة",
        contactType: "phone",
        value: "12345",
        regionCode: "SY",
      },
    ]);
  });

  it("scopes the read to the owning parent (AC-8, AC-9)", async () => {
    const alice = await seedParentAndChild("clerk-safety-alice");
    await seedParentAndChild("clerk-safety-bob");
    const intake = makeIntake({ screen: async () => ({ outcome: "passed" }) });
    const result = await intake.submit(
      asUser("clerk-safety-alice"),
      alice.childId as never,
      submission,
      null,
    );
    await expect(
      safetyService().readSafety(
        asUser("clerk-safety-bob"),
        result.conversationId as never,
      ),
    ).rejects.toThrow();
    await expect(
      safetyService().readSupportCard(
        asUser("clerk-safety-bob"),
        result.conversationId as never,
      ),
    ).rejects.toThrow();
  });

  it("never stores the note text on the conversation row (AC-14)", async () => {
    const { childId } = await seedParentAndChild("clerk-safety-note");
    const note = "عنده كدمات خاصة";
    const intake = makeIntake({
      screen: async () => ({
        outcome: "redirected",
        reasonCategory: "professional_support_suggested",
      }),
    });
    const result = await intake.submit(
      asUser("clerk-safety-note"),
      childId as never,
      submission,
      note,
    );
    const dump = await pg.query<{ dump: string }>(
      "SELECT row_to_json(c)::text AS dump FROM conversations c WHERE c.id = $1",
      [result.conversationId],
    );
    expect(dump.rows[0]?.dump).not.toContain(note);
  });

  void parentId;
});
