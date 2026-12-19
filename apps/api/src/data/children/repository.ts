export interface ChildrenRepository {
  create: (parentId: string, data: { firstName: string; ageYears: number; gender: string }) => Promise<unknown>;
  findByParent: (parentId: string) => Promise<unknown[]>;
  findById: (parentId: string, childId: string) => Promise<unknown | undefined>;
  update: (parentId: string, childId: string, data: Record<string, unknown>) => Promise<unknown | undefined>;
  delete: (parentId: string, childId: string) => Promise<boolean>;
  countByParent: (parentId: string) => Promise<number>;
}

export function createChildrenRepository(): ChildrenRepository {
  return {
    async create(parentId, data) {
      throw new Error("Not implemented");
    },
    async findByParent(parentId) {
      throw new Error("Not implemented");
    },
    async findById(parentId, childId) {
      throw new Error("Not implemented");
    },
    async update(parentId, childId, data) {
      throw new Error("Not implemented");
    },
    async delete(parentId, childId) {
      throw new Error("Not implemented");
    },
    async countByParent(parentId) {
      throw new Error("Not implemented");
    },
  };
}
