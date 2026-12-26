import type { ClerkUserId, ParentId } from "../../home/application/home";

export type ChildRecord = {
  readonly childId: string;
  readonly firstName: string | null;
  readonly ageYears: 3 | 4 | 5;
  readonly gender: "boy" | "girl" | null;
};

export type ChildSummary = Omit<ChildRecord, "gender">;
export type NewChild = {
  readonly firstName: string | null;
  readonly ageYears: 3 | 4 | 5;
  readonly gender: "boy" | "girl" | null;
};

export type ChildChanges = Partial<NewChild>;

export interface ChildrenRepository {
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>;
  list(parentId: ParentId): Promise<readonly ChildRecord[]>;
  get(parentId: ParentId, childId: string): Promise<ChildRecord | null>;
  create(parentId: ParentId, child: NewChild): Promise<ChildRecord>;
  update(
    parentId: ParentId,
    childId: string,
    changes: ChildChanges,
  ): Promise<ChildRecord | null>;
  delete(parentId: ParentId, childId: string): Promise<boolean>;
}

export interface DeleteAuthorization {
  consume(parentId: ParentId, token: string | undefined): Promise<boolean>;
}

export class ChildLimitReachedError extends Error {
  constructor() {
    super("A parent may have at most five children");
    this.name = "ChildLimitReachedError";
  }
}

export class DeleteAuthorizationRequiredError extends Error {
  constructor() {
    super("A valid Parent Gate authorization is required");
    this.name = "DeleteAuthorizationRequiredError";
  }
}

export function createChildrenService(
  repository: ChildrenRepository,
  deleteAuthorization: DeleteAuthorization,
) {
  return {
    list: async (clerkId: ClerkUserId) => {
      const parent = await repository.ensureParent(clerkId);
      return repository.list(parent);
    },
    get: async (clerkId: ClerkUserId, childId: string) => {
      const parent = await repository.ensureParent(clerkId);
      return repository.get(parent, childId);
    },
    create: async (clerkId: ClerkUserId, child: NewChild) => {
      const parent = await repository.ensureParent(clerkId);
      return repository.create(parent, child);
    },
    update: async (
      clerkId: ClerkUserId,
      childId: string,
      changes: ChildChanges,
    ) => {
      const parent = await repository.ensureParent(clerkId);
      return repository.update(parent, childId, changes);
    },
    delete: async (
      clerkId: ClerkUserId,
      childId: string,
      token: string | undefined,
    ) => {
      const parent = await repository.ensureParent(clerkId);
      // Ownership is checked before consuming a one-time token so that a
      // foreign or missing child cannot burn a valid parent's authorization.
      const existing = await repository.get(parent, childId);
      if (!existing) return false;

      const isAuthorized = await deleteAuthorization.consume(parent, token);
      console.log("Is user authorized deleting child: ", isAuthorized);
      if (!isAuthorized) {
        throw new DeleteAuthorizationRequiredError();
      }
      return repository.delete(parent, childId);
    },
  };
}

export type ChildrenService = ReturnType<typeof createChildrenService>;
