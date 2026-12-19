export interface IntakeRepository {
  create: (parentId: string, data: Record<string, unknown>) => Promise<unknown>;
  findById: (parentId: string, intakeId: string) => Promise<unknown | undefined>;
}

export function createIntakeRepository(): IntakeRepository {
  return {
    async create(parentId, data) {
      throw new Error("Not implemented");
    },
    async findById(parentId, intakeId) {
      throw new Error("Not implemented");
    },
  };
}
