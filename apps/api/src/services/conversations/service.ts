import type { ConversationsRepository } from "../../data/conversations/repository";
import type { StoryRepository } from "../../data/story/repository";

export interface ConversationsService {
  getByChild: (childId: string) => Promise<unknown[]>;
  getById: (conversationId: string) => Promise<unknown>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createConversationsService(
  convosRepo: ConversationsRepository,
  storyRepo: StoryRepository,
): ConversationsService {
  return {
    async getByChild(childId) {
      throw new Error("Not implemented");
    },
    async getById(conversationId) {
      throw new Error("Not implemented");
    },
    async create(data) {
      throw new Error("Not implemented");
    },
  };
}
