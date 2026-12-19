export interface StoryRepository {
  findByConversation: (conversationId: string) => Promise<unknown[]>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createStoryRepository(): StoryRepository {
  return {
    async findByConversation(conversationId) {
      throw new Error("Not implemented");
    },
    async create(data) {
      throw new Error("Not implemented");
    },
  };
}
