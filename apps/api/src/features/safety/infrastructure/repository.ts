import { and, asc, eq, isNotNull } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { SupportResource } from "@hamsa/contracts";
import {
  children,
  conversations,
  parents,
  supportResources,
} from "../../../db/schema";
import type { relations } from "../../../db/schema/relations";
import { parentId } from "../../home/application/home";
import type {
  SafetyConversationRecord,
  SafetyRepository,
} from "../application/safety";

type SafetyDatabase = NodePgDatabase<typeof relations>;

export function createSafetyRepository(
  database: SafetyDatabase,
): SafetyRepository {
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

    async findConversation(ownerId, conversation) {
      const rows = await database
        .select({
          conversationId: conversations.id,
          childId: conversations.childId,
          childFirstName: children.firstName,
          state: conversations.state,
          safetyOutcome: conversations.safetyOutcome,
          reasonCategory: conversations.reasonCategory,
          guidanceSnapshot: conversations.guidanceSnapshot,
        })
        .from(conversations)
        .innerJoin(children, eq(children.id, conversations.childId))
        .where(
          and(
            eq(conversations.id, conversation),
            eq(children.parentId, ownerId),
          ),
        )
        .limit(1);
      const row = rows[0];
      if (!row) return null;
      const record: SafetyConversationRecord = {
        conversationId: row.conversationId,
        childId: row.childId,
        childFirstName: row.childFirstName ?? null,
        state: row.state,
        safetyOutcome: row.safetyOutcome ?? "passed",
        reasonCategory: row.reasonCategory ?? null,
        hasGuidanceSnapshot: row.guidanceSnapshot !== null,
      };
      return record;
    },

    async listActiveResources() {
      const rows = await database
        .select({
          id: supportResources.id,
          label: supportResources.labelAr,
          contactType: supportResources.contactType,
          value: supportResources.value,
          regionCode: supportResources.regionCode,
        })
        .from(supportResources)
        .where(
          and(
            eq(supportResources.active, true),
            isNotNull(supportResources.verifiedAt),
          ),
        )
        .orderBy(asc(supportResources.labelAr));
      return rows
        .filter(
          (row) =>
            row.label.trim().length > 0 &&
            row.value.trim().length > 0 &&
            row.regionCode !== null &&
            row.regionCode.trim().length > 0,
        )
        .map((row): SupportResource => ({
          id: row.id,
          label: row.label,
          contactType: row.contactType,
          value: row.value,
          regionCode: row.regionCode as string,
        }));
    },
  };
}
