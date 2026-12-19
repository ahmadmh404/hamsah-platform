import type { ChildrenRepository } from "../../data/children/repository";
import type { AppError } from "../../errors";

export interface ChildrenService {
  addChild: (parentId: string, data: { firstName: string; ageYears: number; gender: "boy" | "girl" }) => Promise<unknown>;
  getChildren: (parentId: string) => Promise<unknown[]>;
  getChild: (parentId: string, childId: string) => Promise<unknown>;
  updateChild: (parentId: string, childId: string, data: Partial<{ firstName: string; ageYears: number; gender: "boy" | "girl"; archived: boolean }>) => Promise<unknown>;
  deleteChild: (parentId: string, childId: string) => Promise<void>;
}

export function createChildrenService(repo: ChildrenRepository): ChildrenService {
  return {
    async addChild(parentId, data) {
      throw new Error("Not implemented");
    },
    async getChildren(parentId) {
      throw new Error("Not implemented");
    },
    async getChild(parentId, childId) {
      throw new Error("Not implemented");
    },
    async updateChild(parentId, childId, data) {
      throw new Error("Not implemented");
    },
    async deleteChild(parentId, childId) {
      throw new Error("Not implemented");
    },
  };
}
