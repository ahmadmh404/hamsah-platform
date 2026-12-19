export interface ParentGateRepository {
  createChallenge: (parentId: string, data: Record<string, unknown>) => Promise<unknown>;
  findChallenge: (parentId: string, challengeId: string) => Promise<unknown | undefined>;
  findState: (parentId: string) => Promise<unknown | undefined>;
}

export function createParentGateRepository(): ParentGateRepository {
  return {
    async createChallenge(parentId, data) {
      throw new Error("Not implemented");
    },
    async findChallenge(parentId, challengeId) {
      throw new Error("Not implemented");
    },
    async findState(parentId) {
      throw new Error("Not implemented");
    },
  };
}
