import type { ParentGateRepository } from "../../data/parentGate/repository";

export interface ParentGateService {
  issueChallenge: (parentId: string, data: Record<string, unknown>) => Promise<unknown>;
  verifyChallenge: (parentId: string, challengeId: string, answer: string) => Promise<unknown>;
}

export function createParentGateService(repo: ParentGateRepository): ParentGateService {
  return {
    async issueChallenge(parentId, data) {
      throw new Error("Not implemented");
    },
    async verifyChallenge(parentId, challengeId, answer) {
      throw new Error("Not implemented");
    },
  };
}
