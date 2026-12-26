import { and, asc, eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { createHmac, timingSafeEqual } from "node:crypto";
import { children, parents, parentGateTokens } from "../../../db/schema";
import { relations } from "../../../db/schema/relations";
import { parentId, type ParentId } from "../../home/application/home";
import {
  ChildLimitReachedError,
  type ChildChanges,
  type ChildRecord,
  type ChildrenRepository,
  type NewChild,
} from "../application/children";

type ChildrenDatabase = NodePgDatabase<typeof relations>;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createChildrenRepository(
  database: ChildrenDatabase,
): ChildrenRepository {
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

    async list(ownerId) {
      const rows = await database
        .select({
          id: children.id,
          firstName: children.firstName,
          ageYears: children.ageYears,
          gender: children.gender,
        })
        .from(children)
        .where(eq(children.parentId, ownerId))
        .orderBy(asc(children.createdAt), asc(children.id));
      return rows.map(mapChild);
    },
    async get(ownerId, childId) {
      const rows = await database
        .select({
          id: children.id,
          firstName: children.firstName,
          ageYears: children.ageYears,
          gender: children.gender,
        })
        .from(children)
        .where(and(eq(children.parentId, ownerId), eq(children.id, childId)))
        .limit(1);
      return rows[0] ? mapChild(rows[0]) : null;
    },
    async create(ownerId, child) {
      return database.transaction(async (tx) => {
        // node-postgres returns a result object; pglite returns rows directly.
        // Reading the row count defensively keeps the lock contract portable.
        const locked = await tx.execute<{ id: string }>(
          sql`SELECT id FROM parents WHERE id = ${ownerId} FOR UPDATE`,
        );
        const lockedRows = Array.isArray(locked) ? locked : locked.rows;
        if (lockedRows.length === 0) throw new Error("Parent is unavailable");
        const count = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(children)
          .where(eq(children.parentId, ownerId));
        if ((count[0]?.count ?? 0) >= 5) throw new ChildLimitReachedError();
        const rows = await tx
          .insert(children)
          .values({
            parentId: ownerId,
            firstName: child.firstName,
            ageYears: child.ageYears,
            gender: child.gender,
          })
          .returning({
            id: children.id,
            firstName: children.firstName,
            ageYears: children.ageYears,
            gender: children.gender,
          });
        if (!rows[0]) throw new Error("Child insert did not return a row");
        return mapChild(rows[0]);
      });
    },
    async update(ownerId, childId, changes: ChildChanges) {
      const patch: {
        firstName?: string | null;
        ageYears?: 3 | 4 | 5;
        gender?: "boy" | "girl" | null;
        updatedAt: Date;
      } = { updatedAt: new Date() };
      if (changes.firstName !== undefined) patch.firstName = changes.firstName;
      if (changes.ageYears !== undefined) patch.ageYears = changes.ageYears;
      if (changes.gender !== undefined) patch.gender = changes.gender;
      const rows = await database
        .update(children)
        .set(patch)
        .where(and(eq(children.parentId, ownerId), eq(children.id, childId)))
        .returning({
          id: children.id,
          firstName: children.firstName,
          ageYears: children.ageYears,
          gender: children.gender,
        });
      return rows[0] ? mapChild(rows[0]) : null;
    },
    async delete(ownerId, childId) {
      const rows = await database
        .delete(children)
        .where(and(eq(children.parentId, ownerId), eq(children.id, childId)))
        .returning({ id: children.id });
      return rows.length > 0;
    },
  };
}

export function createDeleteAuthorization(database: ChildrenDatabase) {
  return {
    async consume(
      ownerId: ParentId,
      token: string | undefined,
    ): Promise<boolean> {
      if (!token) return false;
      const parts = token.split(".");
      if (parts.length !== 2) return false;
      const [payload, signature] = parts as [string, string];
      if (!payload || !signature) return false;
      const secret = process.env.GATE_TOKEN_SECRET;
      if (!secret) return false;

      const expected = createHmac("sha256", secret)
        .update(payload)
        .digest("base64url");

      const actualBuffer = Buffer.from(signature);
      const expectedBuffer = Buffer.from(expected);

      if (
        actualBuffer.length !== expectedBuffer.length ||
        !timingSafeEqual(actualBuffer, expectedBuffer)
      )
        return false;
      let claims: { jti?: unknown; parentId?: unknown; exp?: unknown };
      try {
        const decoded: unknown = JSON.parse(
          Buffer.from(payload, "base64url").toString("utf8"),
        );
        if (typeof decoded !== "object" || decoded === null) return false;
        claims = decoded as typeof claims;
      } catch {
        return false;
      }

      const { jti, parentId: tokenParentId, exp } = claims;
      if (
        typeof jti !== "string" ||
        !UUID_PATTERN.test(jti) ||
        tokenParentId !== ownerId ||
        typeof exp !== "number" ||
        !Number.isFinite(exp) ||
        exp <= Math.floor(Date.now() / 1000)
      )
        return false;
      const consumed = await database
        .update(parentGateTokens)
        .set({ usedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(parentGateTokens.jti, jti),
            eq(parentGateTokens.parentId, ownerId),
            sql`${parentGateTokens.usedAt} IS NULL`,
            sql`${parentGateTokens.expiresAt} > now()`,
          ),
        )
        .returning({ jti: parentGateTokens.jti });
      return consumed.length === 1;
    },
  };
}

function mapChild(row: {
  id: string;
  firstName: string | null;
  ageYears: number;
  gender: "boy" | "girl" | null;
}): ChildRecord {
  if (row.ageYears !== 3 && row.ageYears !== 4 && row.ageYears !== 5)
    throw new Error("Database returned unsupported child age");
  return {
    childId: row.id,
    firstName: row.firstName,
    ageYears: row.ageYears,
    gender: row.gender,
  };
}
