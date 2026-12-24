import {
  and,
  asc,
  desc,
  eq,
  isNotNull,
  isNull,
  lte,
  notInArray,
} from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  checkIns,
  children,
  conversations,
  parents,
  storyAssets,
} from "../../../db/schema";
import { relations } from "../../../db/schema/relations";
import {
  HomeChildNotFoundError,
  ParentResolutionError,
  parentId,
  type HomeRepository,
} from "../application/home";

type HomeDatabase = NodePgDatabase<typeof relations>;
const terminalStates = [
  "closed",
  "redirected",
  "fallback_no_template",
] as const;
const recentLimit = 3;

const situationColumns = {
  conversationId: conversations.id,
  state: conversations.state,
  triggerContext: conversations.triggerContext,
  behaviorType: conversations.behaviorType,
  createdAt: conversations.createdAt,
  checkInDueAt: conversations.checkInDueAt,
  storyStatus: storyAssets.status,
};

function hasSituationSnapshot() {
  return and(
    isNotNull(conversations.triggerContext),
    isNotNull(conversations.behaviorType),
  );
}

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
    async loadHome(ownerId, requestedChildId, now) {
      const selected = await selectChild(database, ownerId, requestedChildId);
      if (!selected)
        return {
          isFirstRun: true,
          selectedChildId: null,
          activeSituation: null,
          checkIn: null,
          recent: [],
        };

      const [active, due, recentRows] = await Promise.all([
        loadActiveSituation(database, selected.id),
        loadDueCheckIn(database, selected.id, now),
        loadRecentSituations(database, selected.id),
      ]);
      const recent = recentRows
        .filter((record) => record.conversationId !== active?.conversationId)
        .slice(0, recentLimit);

      return {
        isFirstRun: false,
        selectedChildId: selected.id,
        activeSituation: active
          ? {
              conversationId: active.conversationId,
              childFirstName: selected.firstName,
              triggerContext: active.triggerContext,
              behaviorType: active.behaviorType,
              state: active.state,
              storyStatus: active.storyStatus,
              createdAt: active.createdAt.toISOString(),
            }
          : null,
        checkIn: due
          ? {
              conversationId: due.conversationId,
              childFirstName: selected.firstName,
              triggerContext: due.triggerContext,
              dueAt: due.checkInDueAt.toISOString(),
            }
          : null,
        recent: recent.map((record) => ({
          conversationId: record.conversationId,
          triggerContext: record.triggerContext,
          behaviorType: record.behaviorType,
          createdAt: record.createdAt.toISOString(),
        })),
      };
    },
  };
}

async function selectChild(
  database: HomeDatabase,
  ownerId: string,
  requestedChildId: string | undefined,
) {
  const rows = await database
    .select({ id: children.id, firstName: children.firstName })
    .from(children)
    .where(
      requestedChildId
        ? and(eq(children.parentId, ownerId), eq(children.id, requestedChildId))
        : eq(children.parentId, ownerId),
    )
    .orderBy(asc(children.createdAt), asc(children.id))
    .limit(1);
  const child = rows[0];
  if (requestedChildId && !child) throw new HomeChildNotFoundError();
  return child;
}

async function loadActiveSituation(database: HomeDatabase, childId: string) {
  const rows = await database
    .select(situationColumns)
    .from(conversations)
    .leftJoin(storyAssets, eq(storyAssets.conversationId, conversations.id))
    .where(
      and(
        eq(conversations.childId, childId),
        hasSituationSnapshot(),
        notInArray(conversations.state, [...terminalStates]),
      ),
    )
    .orderBy(desc(conversations.createdAt), desc(conversations.id))
    .limit(1);
  const row = rows[0];
  if (!row || !row.triggerContext || !row.behaviorType) return null;
  return {
    ...row,
    triggerContext: row.triggerContext,
    behaviorType: row.behaviorType,
  };
}

async function loadDueCheckIn(
  database: HomeDatabase,
  childId: string,
  now: Date,
) {
  const rows = await database
    .select({
      conversationId: conversations.id,
      triggerContext: conversations.triggerContext,
      checkInDueAt: conversations.checkInDueAt,
    })
    .from(conversations)
    .leftJoin(checkIns, eq(checkIns.conversationId, conversations.id))
    .where(
      and(
        eq(conversations.childId, childId),
        hasSituationSnapshot(),
        isNotNull(conversations.checkInDueAt),
        lte(conversations.checkInDueAt, now),
        // A check-in stays pending until it is answered or dismissed; a closed
        // conversation can still carry a pending check-in without an active card.
        isNull(checkIns.answeredAt),
        isNull(checkIns.dismissedAt),
      ),
    )
    .orderBy(asc(conversations.checkInDueAt), asc(conversations.id))
    .limit(1);
  const row = rows[0];
  if (!row || !row.triggerContext || !row.checkInDueAt) return null;
  return {
    conversationId: row.conversationId,
    triggerContext: row.triggerContext,
    checkInDueAt: row.checkInDueAt,
  };
}

async function loadRecentSituations(database: HomeDatabase, childId: string) {
  const rows = await database
    .select({
      conversationId: conversations.id,
      triggerContext: conversations.triggerContext,
      behaviorType: conversations.behaviorType,
      createdAt: conversations.createdAt,
    })
    .from(conversations)
    .where(and(eq(conversations.childId, childId), hasSituationSnapshot()))
    .orderBy(desc(conversations.createdAt), desc(conversations.id))
    .limit(recentLimit + 1);
  return rows.flatMap((row) =>
    row.triggerContext && row.behaviorType
      ? [
          {
            conversationId: row.conversationId,
            triggerContext: row.triggerContext,
            behaviorType: row.behaviorType,
            createdAt: row.createdAt,
          },
        ]
      : [],
  );
}
