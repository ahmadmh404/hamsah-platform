import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { children, parents } from "../../../db/schema";
import { relations } from "../../../db/schema/relations";
import {
  ParentResolutionError,
  parentId,
  type HomeRepository,
} from "../application/home";

type HomeDatabase = NodePgDatabase<typeof relations>;

export function createHomeRepository(database: HomeDatabase): HomeRepository {
  return {
    async ensureParentForClerkUser(clerkUserId) {
      try {
        const inserted = await database
          .insert(parents)
          .values({ clerkUserId })
          .onConflictDoNothing({ target: parents.clerkUserId })
          .returning({ id: parents.id });
        const insertedId = inserted[0]?.id;
        if (insertedId) return parentId(insertedId);
        const rows = await database
          .select({ id: parents.id })
          .from(parents)
          .where(eq(parents.clerkUserId, clerkUserId))
          .limit(1);
        const found = rows[0]?.id;
        if (!found)
          throw new Error("Parent upsert did not return or find a parent");
        return parentId(found);
      } catch (cause) {
        throw new ParentResolutionError(cause);
      }
    },
    async hasChildren(ownerId) {
      const rows = await database
        .select({ id: children.id })
        .from(children)
        .where(eq(children.parentId, ownerId))
        .limit(1);
      return rows.length > 0;
    },
  };
}
