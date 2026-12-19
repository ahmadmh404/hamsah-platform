import * as schema from "./index";
import { defineRelations } from "drizzle-orm";

export const relations = defineRelations(schema, (r) => ({
  parents: {
    children: r.many.children({
      from: r.parents.id,
      to: r.children.parentId,
    }),
    checkIns: r.many.checkIns({
      from: r.parents.id,
      to: r.checkIns.parentId,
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
    situations: r.many.situations({
      from: r.children.id,
      to: r.situations.childId,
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
  situations: {
    child: r.one.children({
      from: r.situations.childId,
      to: r.children.id,
    }),
    guidanceSnapshot: r.one.guidanceSnapshots({
      from: r.situations.id,
      to: r.guidanceSnapshots.situationId,
    }),
    checkIns: r.many.checkIns({
      from: r.situations.id,
      to: r.checkIns.situationId,
    }),
  },
  guidanceSnapshots: {
    situation: r.one.situations({
      from: r.guidanceSnapshots.situationId,
      to: r.situations.id,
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
    parent: r.one.parents({
      from: r.checkIns.parentId,
      to: r.parents.id,
    }),
    situation: r.one.situations({
      from: r.checkIns.situationId,
      to: r.situations.id,
    }),
  },
  contentEntries: {
    guidanceSnapshot: r.one.guidanceSnapshots({
      from: r.contentEntries.guidanceSnapshotId,
      to: r.guidanceSnapshots.id,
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
