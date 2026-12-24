export type ClerkUserId = string & { readonly __brand: "ClerkUserId" };
export type ParentId = string & { readonly __brand: "ParentId" };

export function clerkUserId(value: string): ClerkUserId {
  if (!value.trim()) throw new TypeError("Clerk user ID must not be empty");
  return value as ClerkUserId;
}
export function parentId(value: string): ParentId {
  if (!value.trim()) throw new TypeError("Parent ID must not be empty");
  return value as ParentId;
}
export type HomeResult = {
  readonly isFirstRun: boolean;
};

export interface HomeRepository {
  ensureParentForClerkUser(clerkUserId: ClerkUserId): Promise<ParentId>;
  hasChildren(parentId: ParentId): Promise<boolean>;
}
export interface GetHome {
  execute(clerkUserId: ClerkUserId): Promise<HomeResult>;
}
export class ParentResolutionError extends Error {
  constructor(cause: unknown) {
    super("Unable to resolve parent home state", { cause });
    this.name = "ParentResolutionError";
  }
}
export function createGetHome(repository: HomeRepository): GetHome {
  return {
    async execute(authenticatedUserId) {
      try {
        const resolvedParentId =
          await repository.ensureParentForClerkUser(authenticatedUserId);
        return {
          isFirstRun: !(await repository.hasChildren(resolvedParentId)),
        };
      } catch (cause) {
        if (cause instanceof ParentResolutionError) throw cause;
        throw new ParentResolutionError(cause);
      }
    },
  };
}
