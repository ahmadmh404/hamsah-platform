import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { relations } from "../../../db/schema/relations";
import {
  createChildrenRepository,
  createDeleteAuthorization,
} from "../../children/infrastructure/repository";
import { createChildrenService } from "../../children/application/children";
import type { ClerkUserId } from "../../home/application/home";
import {
  createParentGateService,
  GateChallengeNotFoundError,
  GateCooldownActiveError,
} from "../application/parent-gate";
import { createParentGateRepository } from "./repository";

const GATE_SECRET = "test-gate-secret";

let pg: PGlite;
let database: ReturnType<typeof drizzle<typeof relations>>;
let now: Date;
const clock = { now: () => now };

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
}, 30000);

afterEach(async () => {
  await pg.query("TRUNCATE parents CASCADE");
});

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

function makeGate(random: () => number = () => 0.5) {
  const db = database as unknown as Parameters<
    typeof createParentGateRepository
  >[0];
  const repository = createParentGateRepository(db);
  const service = createParentGateService({
    repository,
    clock,
    ids: { uuid: () => crypto.randomUUID() },
    hasher: {
      hash: (value) =>
        createHmac("sha256", GATE_SECRET).update(value).digest("hex"),
    },
    signer: {
      sign: ({ jti, parentId, expiresAt }) => {
        const payload = Buffer.from(
          JSON.stringify({
            jti,
            parentId,
            exp: Math.floor(expiresAt.getTime() / 1000),
          }),
          "utf8",
        ).toString("base64url");
        const signature = createHmac("sha256", GATE_SECRET)
          .update(payload)
          .digest("base64url");
        return `${payload}.${signature}`;
      },
    },
    random,
  });
  const children = createChildrenService(
    createChildrenRepository(db),
    createDeleteAuthorization(db),
  );
  return { repository, service, children };
}

describe("parent gate integration", () => {
  it("issues a challenge, accepts the right answer, and unlocks child delete once", async () => {
    now = new Date();
    const { service, children } = makeGate();
    const user = asUser("clerk-user-a");

    await children.create(user, {
      firstName: "ليلى",
      ageYears: 4,
      gender: "girl",
    });
    const before = await children.list(user);
    const challenge = await service.start(user);
    expect(challenge.choices).toHaveLength(6);
    const answerIndex = challenge.choices.indexOf(
      challenge.prompt.replace("اضغط على الرقم ", ""),
    );
    expect(answerIndex).toBeGreaterThanOrEqual(0);

    const result = await service.verify(
      user,
      challenge.challengeId,
      answerIndex,
    );
    expect(result.status).toBe("passed");
    if (result.status !== "passed") throw new Error("expected passed");
    expect(result.expiresAt).toBe(
      new Date(now.getTime() + 5 * 60 * 1000).toISOString(),
    );

    const deleted = await children.delete(
      user,
      before[0]!.childId,
      result.gateToken,
    );
    expect(deleted).toBe(true);

    // Token is single use: a second delete with the same token fails closed.
    await children.create(user, {
      firstName: "آدم",
      ageYears: 3,
      gender: "boy",
    });
    const after = await children.list(user);
    await expect(
      children.delete(user, after[0]!.childId, result.gateToken),
    ).rejects.toThrow("Parent Gate authorization is required");
  });

  it("locks after three wrong answers, persists the cooldown, and resets after it passes", async () => {
    now = new Date("2026-12-25T10:00:00.000Z");
    const { service } = makeGate();
    const user = asUser("clerk-user-b");

    let challenge = await service.start(user);
    for (const expectedRemaining of [2, 1]) {
      const answer = challenge.prompt.replace("اضغط على الرقم ", "");
      const wrongIndex = challenge.choices.findIndex(
        (choice) => choice !== answer,
      );
      const result = await service.verify(
        user,
        challenge.challengeId,
        wrongIndex,
      );
      expect(result.status).toBe("wrong");
      if (result.status !== "wrong") throw new Error("expected wrong");
      expect(result.attemptsRemaining).toBe(expectedRemaining);
      challenge = result.challenge;
    }

    const answer = challenge.prompt.replace("اضغط على الرقم ", "");
    const wrongIndex = challenge.choices.findIndex(
      (choice) => choice !== answer,
    );
    const locked = await service.verify(
      user,
      challenge.challengeId,
      wrongIndex,
    );
    expect(locked.status).toBe("locked");
    if (locked.status !== "locked") throw new Error("expected locked");
    expect(locked.cooldownSecondsRemaining).toBe(60);

    // A fresh service instance (server restart) still enforces the cooldown.
    const restarted = makeGate();
    await expect(restarted.service.start(user)).rejects.toBeInstanceOf(
      GateCooldownActiveError,
    );
    await expect(
      restarted.service.verify(user, locked.challenge.challengeId, 0),
    ).rejects.toMatchObject({ cooldownSecondsRemaining: 60 });

    now = new Date("2026-12-25T10:01:01.000Z");
    const fresh = await restarted.service.start(user);
    expect(fresh.attemptsRemaining).toBe(3);
  });

  it("returns not_found for foreign or consumed challenges and expires old ones", async () => {
    now = new Date("2026-12-25T10:00:00.000Z");
    const { service } = makeGate();
    const owner = asUser("clerk-user-owner");
    const other = asUser("clerk-user-other");

    const challenge = await service.start(owner);
    await expect(
      service.verify(other, challenge.challengeId, 0),
    ).rejects.toBeInstanceOf(GateChallengeNotFoundError);

    const answerIndex = challenge.choices.indexOf(
      challenge.prompt.replace("اضغط على الرقم ", ""),
    );
    const passed = await service.verify(
      owner,
      challenge.challengeId,
      answerIndex,
    );
    expect(passed.status).toBe("passed");
    await expect(
      service.verify(owner, challenge.challengeId, answerIndex),
    ).rejects.toBeInstanceOf(GateChallengeNotFoundError);

    const expiring = await service.start(owner);
    now = new Date("2026-12-25T10:11:00.000Z");
    await expect(
      service.verify(owner, expiring.challengeId, 0),
    ).rejects.toBeInstanceOf(GateChallengeNotFoundError);
  });

  it("issues a token with a five minute expiry stored against the parent", async () => {
    now = new Date();
    const { service, children } = makeGate();
    const user = asUser("clerk-user-expiry");
    await children.create(user, {
      firstName: "سارة",
      ageYears: 5,
      gender: "girl",
    });

    const challenge = await service.start(user);
    const answerIndex = challenge.choices.indexOf(
      challenge.prompt.replace("اضغط على الرقم ", ""),
    );
    const passed = await service.verify(
      user,
      challenge.challengeId,
      answerIndex,
    );
    if (passed.status !== "passed") throw new Error("expected passed");

    const expectedExpiry = new Date(now.getTime() + 5 * 60 * 1000);
    expect(passed.expiresAt).toBe(expectedExpiry.toISOString());
    const [payload] = passed.gateToken.split(".");
    const claims = JSON.parse(
      Buffer.from(payload!, "base64url").toString("utf8"),
    ) as { jti: string; parentId: string; exp: number };
    expect(claims.exp).toBe(Math.floor(expectedExpiry.getTime() / 1000));

    const stored = await pg.query<{
      expires_at: string;
      used_at: string | null;
    }>("SELECT expires_at, used_at FROM parent_gate_tokens WHERE jti = $1", [
      claims.jti,
    ]);
    expect(stored.rows).toHaveLength(1);
    expect(new Date(stored.rows[0]!.expires_at).toISOString()).toBe(
      expectedExpiry.toISOString(),
    );
    expect(stored.rows[0]!.used_at).toBeNull();
  });
});
