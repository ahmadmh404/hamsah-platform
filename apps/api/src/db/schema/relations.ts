import * as schema from "./index";
import { defineRelations } from "drizzle-orm";

export const relations = defineRelations(schema, (r) => ({
  parents: {
    children: r.many.children({
      from: r.parents.id,
      to: r.children.parentId,
    }),
    gateChallenges: r.many.gateChallenges({
      from: r.parents.id,
      to: r.gateChallenges.parentId,
    }),
    gateState: r.one.parentGateState({
      from: r.parents.id,
      to: r.parentGateState.parentId,
    }),
    gateTokens: r.many.parentGateTokens({
      from: r.parents.id,
      to: r.parentGateTokens.parentId,
    }),
  },
  children: {
    parent: r.one.parents({
      from: r.children.parentId,
      to: r.parents.id,
    }),
    conversations: r.many.conversations({
      from: r.children.id,
      to: r.conversations.childId,
    }),
    intakeDraft: r.one.intakeDrafts({
      from: r.children.id,
      to: r.intakeDrafts.childId,
    }),
  },
  gateChallenges: {
    parent: r.one.parents({
      from: r.gateChallenges.parentId,
      to: r.parents.id,
    }),
  },
  parentGateState: {
    parent: r.one.parents({
      from: r.parentGateState.parentId,
      to: r.parents.id,
    }),
  },
  parentGateTokens: {
    parent: r.one.parents({
      from: r.parentGateTokens.parentId,
      to: r.parents.id,
    }),
  },
  checkIns: {
    conversation: r.one.conversations({
      from: r.checkIns.conversationId,
      to: r.conversations.id,
    }),
  },
  conversations: {
    child: r.one.children({
      from: r.conversations.childId,
      to: r.children.id,
    }),
    storyAsset: r.one.storyAssets({
      from: r.conversations.id,
      to: r.storyAssets.conversationId,
    }),
    checkIn: r.one.checkIns({
      from: r.conversations.id,
      to: r.checkIns.conversationId,
    }),
  },
  storyAssets: {
    conversation: r.one.conversations({
      from: r.storyAssets.conversationId,
      to: r.conversations.id,
    }),
  },
  intakeDrafts: {
    child: r.one.children({
      from: r.intakeDrafts.childId,
      to: r.children.id,
    }),
  },
}));
