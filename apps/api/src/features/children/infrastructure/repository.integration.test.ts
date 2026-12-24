import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { relations } from "../../../db/schema/relations";
import { parentGateTokens } from "../../../db/schema";
import type { ClerkUserId } from "../../home/application/home";
import {
  ChildLimitReachedError,
  createChildrenService,
} from "../application/children";
import {
  createChildrenRepository,
  createDeleteAuthorization,
} from "./repository";

const GATE_SECRET = "test-gate-secret";

let pg: PGlite;
let database: ReturnType<typeof drizzle<typeof relations>>;
let repository: ReturnType<typeof createChildrenRepository>;
let service: ReturnType<typeof createChildrenService>;

beforeAll(async () => {
  process.env.GATE_TOKEN_SECRET = GATE_SECRET;
  pg = new PGlite();
  const migration = await readFile(
    resolve(
      process.cwd(),
      "migrations/20261219150402_model_v1_baseline/migration.sql",
    ),
    "utf8",
  );
  await pg.exec(migration.replaceAll("--> statement-breakpoint", ""));
  database = drizzle({ client: pg, relations } as never);
  const db = database as unknown as Parameters<
    typeof createChildrenRepository
  >[0];
  repository = createChildrenRepository(db);
  service = createChildrenService(repository, createDeleteAuthorization(db));
}, 30000);

afterEach(async () => {
  await pg.query("TRUNCATE parents CASCADE");
});

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

describe("ChildrenRepository", () => {
  it("creates, lists, updates, and deletes owned children", async () => {
    const clerkUser = asUser("clerk-user-a");
    const parent = await repository.ensureParent(clerkUser);
    const created = await repository.create(parent, {
      firstName: "Layla",
      ageYears: 4,
      gender: "girl",
    });
    expect(created).toMatchObject({ firstName: "Layla", ageYears: 4 });

    await repository.create(parent, {
      firstName: null,
      ageYears: 5,
      gender: null,
    });

    const listed = await repository.list(parent);
    expect(listed.map(({ firstName }) => firstName)).toEqual(["Layla", null]);

    const updated = await repository.update(parent, created.childId, {
      firstName: null,
      gender: null,
    });
    expect(updated).toMatchObject({
      childId: created.childId,
      firstName: null,
      gender: null,
    });

    expect(await repository.get(parent, created.childId)).not.toBeNull();
    expect(await repository.delete(parent, created.childId)).toBe(true);
    expect(await repository.get(parent, created.childId)).toBeNull();
  });

  it("keeps foreign children invisible to list, get, update, and delete", async () => {
    const parentA = await repository.ensureParent(asUser("clerk-user-a"));
    const parentB = await repository.ensureParent(asUser("clerk-user-b"));
    const child = await repository.create(parentA, {
      firstName: "Layla",
      ageYears: 4,
      gender: null,
    });

    expect(await repository.list(parentB)).toEqual([]);
    expect(await repository.get(parentB, child.childId)).toBeNull();
    expect(
      await repository.update(parentB, child.childId, { firstName: "Nour" }),
    ).toBeNull();
    expect(await repository.delete(parentB, child.childId)).toBe(false);
    expect(await repository.get(parentA, child.childId)).not.toBeNull();
  });

  it("enforces the five-child limit, including archived rows and concurrent creates", async () => {
    const parent = await repository.ensureParent(asUser("clerk-user-cap"));
    for (let index = 0; index < 4; index += 1) {
      await repository.create(parent, {
        firstName: null,
        ageYears: 4,
        gender: null,
      });
    }

    const results = await Promise.allSettled(
      Array.from({ length: 6 }, () =>
        repository.create(parent, {
          firstName: null,
          ageYears: 4,
          gender: null,
        }),
      ),
    );
    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter(
      (result): result is PromiseRejectedResult => result.status === "rejected",
    );
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(5);
    for (const result of rejected) {
      expect(result.reason).toBeInstanceOf(ChildLimitReachedError);
    }
    expect(await repository.list(parent)).toHaveLength(5);

    await pg.query("UPDATE children SET archived = true WHERE parent_id = $1", [
      parent,
    ]);
    await expect(
      repository.create(parent, {
        firstName: null,
        ageYears: 4,
        gender: null,
      }),
    ).rejects.toBeInstanceOf(ChildLimitReachedError);
  });

  it("cascades child-owned conversations when a child is deleted", async () => {
    const parent = await repository.ensureParent(asUser("clerk-user-cascade"));
    const child = await repository.create(parent, {
      firstName: "Layla",
      ageYears: 4,
      gender: null,
    });
    await pg.query(
      "INSERT INTO conversations (child_id, state, parent_reactions, safety_signals) VALUES ($1, 'intake_in_progress', ARRAY['nothing_yet']::parent_reaction[], ARRAY['none']::safety_signal[])",
      [child.childId],
    );

    expect(await repository.delete(parent, child.childId)).toBe(true);
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM conversations WHERE child_id = $1",
      [child.childId],
    );
    expect(rows.rows[0]?.count).toBe(0);
  });
});

function signToken(payload: Record<string, unknown>): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", GATE_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

async function issueGateToken(
  parentId: string,
  jti: string,
  options: { used?: boolean; expired?: boolean } = {},
) {
  const expiresAt = options.expired
    ? new Date(Date.now() - 60_000)
    : new Date(Date.now() + 60_000);
  await database.insert(parentGateTokens).values({
    jti,
    parentId,
    expiresAt,
    usedAt: options.used ? new Date() : null,
  });
  // Tokens carry explicit expiry claims; the expired case stores an already
  // expired row so both the claim and the persisted row agree.
  return signToken({
    jti,
    parentId,
    exp: Math.floor(
      (options.expired ? Date.now() - 60_000 : Date.now() + 60_000) / 1000,
    ),
  });
}

describe("createDeleteAuthorization", () => {
  it("consumes a valid one-time parent-bound token exactly once", async () => {
    const parent = await repository.ensureParent(asUser("clerk-user-gate"));
    const child = await repository.create(parent, {
      firstName: "Layla",
      ageYears: 4,
      gender: null,
    });
    const token = await issueGateToken(
      parent,
      "123e4567-e89b-42d3-a456-426614174001",
    );

    expect(
      await service.delete(asUser("clerk-user-gate"), child.childId, token),
    ).toBe(true);
    expect(await repository.get(parent, child.childId)).toBeNull();

    const reused = await repository.create(parent, {
      firstName: "Nour",
      ageYears: 5,
      gender: null,
    });
    await expect(
      service.delete(asUser("clerk-user-gate"), reused.childId, token),
    ).rejects.toThrow();
    expect(await repository.get(parent, reused.childId)).not.toBeNull();
  });

  it("rejects expired, wrong-parent, forged, and malformed tokens", async () => {
    const parent = await repository.ensureParent(asUser("clerk-user-gate-a"));
    const other = await repository.ensureParent(asUser("clerk-user-gate-b"));
    const child = await repository.create(parent, {
      firstName: "Layla",
      ageYears: 4,
      gender: null,
    });

    const expired = await issueGateToken(
      parent,
      "123e4567-e89b-42d3-a456-426614174002",
      { expired: true },
    );
    const wrongParent = await issueGateToken(
      other,
      "123e4567-e89b-42d3-a456-426614174003",
    );
    const forged = signToken({
      jti: "123e4567-e89b-42d3-a456-426614174004",
      parentId: parent,
      exp: Math.floor(Date.now() / 1000) + 60,
    });

    for (const token of [expired, wrongParent, forged, "garbage", undefined]) {
      await expect(
        service.delete(asUser("clerk-user-gate-a"), child.childId, token),
      ).rejects.toThrow();
    }
    expect(await repository.get(parent, child.childId)).not.toBeNull();
  });

  it("marks the consumed token row as used", async () => {
    const parent = await repository.ensureParent(asUser("clerk-user-used"));
    const jti = "123e4567-e89b-42d3-a456-426614174005";
    const child = await repository.create(parent, {
      firstName: "Layla",
      ageYears: 4,
      gender: null,
    });
    const token = await issueGateToken(parent, jti);

    await service.delete(asUser("clerk-user-used"), child.childId, token);
    const rows = await database
      .select({ usedAt: parentGateTokens.usedAt })
      .from(parentGateTokens)
      .where(eq(parentGateTokens.jti, jti));
    expect(rows[0]?.usedAt).toBeInstanceOf(Date);
  });
});
