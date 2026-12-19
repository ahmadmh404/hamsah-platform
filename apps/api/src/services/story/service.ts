import type { StoryRepository } from "../../data/story/repository";

export interface StoryService {
  getByConversation: (conversationId: string) => Promise<unknown[]>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createStoryService(repo: StoryRepository): StoryService {
  return {
    async getByConversation(conversationId) {
      throw new Error("Not implemented");
    },
    async create(data) {
      throw new Error("Not implemented");
    },
  };
}
