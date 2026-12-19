export interface ConversationsRepository {
  findByChild: (childId: string) => Promise<unknown[]>;
  findById: (conversationId: string) => Promise<unknown | undefined>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createConversationsRepository(): ConversationsRepository {
  return {
    async findByChild(childId) {
      throw new Error("Not implemented");
    },
    async findById(conversationId) {
      throw new Error("Not implemented");
    },
    async create(data) {
      throw new Error("Not implemented");
    },
  };
}
