import type { IntakeRepository } from "../../data/intake/repository";

export interface IntakeService {
  submit: (parentId: string, childId: string, data: Record<string, unknown>) => Promise<unknown>;
}

export function createIntakeService(repo: IntakeRepository): IntakeService {
  return {
    async submit(parentId, childId, data) {
      throw new Error("Not implemented");
    },
  };
}
