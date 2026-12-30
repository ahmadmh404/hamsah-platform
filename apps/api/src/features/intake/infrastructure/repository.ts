import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  children,
  conversations,
  intakeDrafts,
  parents,
} from "../../../db/schema";
import type { IntakeDraftPayload } from "../../../db/schema/intake-draft-payload";
import { relations } from "../../../db/schema/relations";
import { parentId } from "../../home/application/home";
import type {
  IntakeDraft,
  IntakeRepository,
  ScreeningPort,
} from "../application/intake";

type IntakeDatabase = NodePgDatabase<typeof relations>;

function asStored(payload: IntakeDraft): IntakeDraftPayload {
  return payload as IntakeDraftPayload;
}

export function createIntakeRepository(
  database: IntakeDatabase,
): IntakeRepository {
  const belongs = async (ownerId: string, childId: string) => {
    const rows = await database
      .select({ id: children.id })
      .from(children)
      .where(and(eq(children.parentId, ownerId), eq(children.id, childId)))
      .limit(1);
    return rows.length === 1;
  };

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

    async childBelongs(ownerId, childId) {
      return belongs(ownerId, childId);
    },

    async findDraft(ownerId, childId) {
      if (!(await belongs(ownerId, childId))) return null;
      const rows = await database
        .select({ payload: intakeDrafts.payload })
        .from(intakeDrafts)
        .where(eq(intakeDrafts.childId, childId))
        .limit(1);
      const row = rows[0];
      return row ? (row.payload as IntakeDraft) : null;
    },

    async saveDraft(ownerId, childId, payload, now) {
      if (!(await belongs(ownerId, childId))) return false;
      await database
        .insert(intakeDrafts)
        .values({
          childId,
          payload: asStored(payload),
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: intakeDrafts.childId,
          set: { payload: asStored(payload), updatedAt: now },
        });
      return true;
    },

    async deleteDraft(ownerId, childId) {
      if (!(await belongs(ownerId, childId))) return false;
      await database
        .delete(intakeDrafts)
        .where(eq(intakeDrafts.childId, childId));
      return true;
    },

    async createConversationAndClearDraft(ownerId, childId, input) {
      return database.transaction(async (tx) => {
        const owned = await tx
          .select({ id: children.id })
          .from(children)
          .where(and(eq(children.parentId, ownerId), eq(children.id, childId)))
          .limit(1);
        if (owned.length === 0) return null;
        const inserted = await tx
          .insert(conversations)
          .values({
            childId,
            state: "safety_screening",
            triggerContext: input.submission.triggerContext,
            behaviorType: input.submission.behaviorType,
            parentReactions: [...input.submission.parentReactions],
            safetySignals: [...input.submission.safetySignals],
            ageAtSituation: input.submission.ageAtSituation,
            safetyOutcome: input.safetyOutcome,
          })
          .returning({ id: conversations.id });
        const conversationId = inserted[0]?.id;
        if (!conversationId)
          throw new Error("Conversation insert did not return a row");
        await tx.delete(intakeDrafts).where(eq(intakeDrafts.childId, childId));
        return conversationId;
      });
    },
  };
}

/** Feature 7 placeholder: every submission passes until feature 8 ships the real screen. */
export function createPassingScreeningPort(): ScreeningPort {
  return {
    async screen() {
      return "passed";
    },
  };
}
