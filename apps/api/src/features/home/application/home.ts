export type ClerkUserId = string & { readonly __brand: "ClerkUserId" };
export type ParentId = string & { readonly __brand: "ParentId" };
export type ChildId = string & { readonly __brand: "ChildId" };

export function clerkUserId(value: string): ClerkUserId {
  if (!value.trim()) throw new TypeError("Clerk user ID must not be empty");
  return value as ClerkUserId;
}
export function parentId(value: string): ParentId {
  if (!value.trim()) throw new TypeError("Parent ID must not be empty");
  return value as ParentId;
}
export function childId(value: string): ChildId {
  if (!value.trim()) throw new TypeError("Child ID must not be empty");
  return value as ChildId;
}
export type HomeResult = {
  readonly isFirstRun: boolean;
  readonly selectedChildId: string | null;
  readonly activeSituation: import("@hamsa/contracts").ActiveSituation | null;
  readonly checkIn: import("@hamsa/contracts").CheckInReminder | null;
  readonly recent: readonly import("@hamsa/contracts").RecentSituation[];
};
export interface HomeRepository {
  ensureParentForClerkUser(clerkUserId: ClerkUserId): Promise<ParentId>;
  loadHome(
    parentId: ParentId,
    childId: ChildId | undefined,
    now: Date,
  ): Promise<HomeResult>;
}
export interface GetHome {
  execute(clerkUserId: ClerkUserId, childId?: ChildId): Promise<HomeResult>;
}
export class ParentResolutionError extends Error {
  constructor(cause: unknown) {
    super("Unable to resolve parent home state", { cause });
    this.name = "ParentResolutionError";
  }
}
export class HomeChildNotFoundError extends Error {
  constructor() {
    super("The requested child does not belong to this parent");
    this.name = "HomeChildNotFoundError";
  }
}
export function createGetHome(
  repository: HomeRepository,
  clock: () => Date = () => new Date(),
): GetHome {
  return {
    async execute(authenticatedUserId, childId) {
      try {
        const resolvedParentId =
          await repository.ensureParentForClerkUser(authenticatedUserId);
        return await repository.loadHome(resolvedParentId, childId, clock());
      } catch (cause) {
        if (
          cause instanceof ParentResolutionError ||
          cause instanceof HomeChildNotFoundError
        )
          throw cause;
        throw new ParentResolutionError(cause);
      }
    },
  };
}
