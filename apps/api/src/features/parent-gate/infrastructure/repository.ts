import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  gateChallenges,
  parentGateState,
  parentGateTokens,
  parents,
} from "../../../db/schema";
import { relations } from "../../../db/schema/relations";
import { parentId } from "../../home/application/home";
import type {
  GateChallengeRecord,
  NewGateChallengeRecord,
  ParentGateRepository,
} from "../application/parent-gate";

type GateDatabase = NodePgDatabase<typeof relations>;

export function createParentGateRepository(
  database: GateDatabase,
): ParentGateRepository {
  return {
    async ensureParent(clerkUserId) {
      const inserted = await database
        .insert(parents)
        .values({ clerkUserId })
        .onConflictDoNothing({ target: parents.clerkUserId })
        .returning({ id: parents.id });
      const createdId = inserted[0]?.id;
      if (createdId) return parentId(createdId);
      const existing = await database
        .select({ id: parents.id })
        .from(parents)
        .where(eq(parents.clerkUserId, clerkUserId))
        .limit(1);
      const id = existing[0]?.id;
      if (!id) throw new Error("Parent upsert did not return or find a parent");
      return parentId(id);
    },

    async getState(ownerId) {
      const rows = await database
        .select({
          failedAttempts: parentGateState.failedAttempts,
          cooldownUntil: parentGateState.cooldownUntil,
        })
        .from(parentGateState)
        .where(eq(parentGateState.parentId, ownerId))
        .limit(1);
      return rows[0] ?? { failedAttempts: 0, cooldownUntil: null };
    },

    async recordFailure(ownerId, failedAttempts, cooldownUntil) {
      const now = new Date();
      await database
        .insert(parentGateState)
        .values({
          parentId: ownerId,
          failedAttempts,
          cooldownUntil,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: parentGateState.parentId,
          set: { failedAttempts, cooldownUntil, updatedAt: now },
        });
    },

    async resetFailures(ownerId) {
      await database
        .insert(parentGateState)
        .values({ parentId: ownerId, failedAttempts: 0, cooldownUntil: null })
        .onConflictDoUpdate({
          target: parentGateState.parentId,
          set: {
            failedAttempts: 0,
            cooldownUntil: null,
            updatedAt: new Date(),
          },
        });
    },

    async deactivateActiveChallenges(ownerId, now) {
      await database
        .update(gateChallenges)
        .set({ isActive: false, updatedAt: now })
        .where(
          and(
            eq(gateChallenges.parentId, ownerId),
            eq(gateChallenges.isActive, true),
          ),
        );
    },

    async createChallenge(ownerId, record: NewGateChallengeRecord) {
      const now = new Date();
      await database.insert(gateChallenges).values({
        id: record.challengeId,
        parentId: ownerId,
        question: record.question,
        answerHash: record.answerHash,
        // Drizzle types a text array column as `string[][]` when `.$type<string[]>()` is
        // chained with `.array()`, but Postgres stores a flat text array here.
        choices: [...record.choices] as unknown as string[][],
        isActive: true,
        expiresAt: record.expiresAt,
        consumed: false,
        createdAt: now,
        updatedAt: now,
      });
    },

    async findOwnedChallenge(ownerId, challengeId) {
      const rows = await database
        .select({
          id: gateChallenges.id,
          parentId: gateChallenges.parentId,
          question: gateChallenges.question,
          answerHash: gateChallenges.answerHash,
          choices: gateChallenges.choices,
          expiresAt: gateChallenges.expiresAt,
          consumed: gateChallenges.consumed,
        })
        .from(gateChallenges)
        .where(
          and(
            eq(gateChallenges.parentId, ownerId),
            eq(gateChallenges.id, challengeId),
          ),
        )
        .limit(1);
      const row = rows[0];
      if (!row || !row.answerHash || !row.choices || !row.expiresAt)
        return null;
      return {
        challengeId: row.id,
        parentId: parentId(row.parentId),
        question: row.question,
        answerHash: row.answerHash,
        choices: row.choices as unknown as readonly string[],
        expiresAt: row.expiresAt,
        consumed: row.consumed,
      } satisfies GateChallengeRecord;
    },

    async consumeChallenge(ownerId, challengeId, now) {
      const rows = await database
        .update(gateChallenges)
        .set({ consumed: true, isActive: false, updatedAt: now })
        .where(
          and(
            eq(gateChallenges.parentId, ownerId),
            eq(gateChallenges.id, challengeId),
            eq(gateChallenges.consumed, false),
          ),
        )
        .returning({ id: gateChallenges.id });
      return rows.length === 1;
    },

    async issueToken({ jti, parentId: ownerId, expiresAt }) {
      const now = new Date();
      await database.insert(parentGateTokens).values({
        jti,
        parentId: ownerId,
        expiresAt,
        usedAt: null,
        createdAt: now,
        updatedAt: now,
      });
    },
  };
}
