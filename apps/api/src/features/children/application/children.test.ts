import { beforeEach, describe, expect, it, vi } from "vitest";
import { clerkUserId, parentId } from "../../home/application/home";
import {
  ChildLimitReachedError,
  createChildrenService,
  DeleteAuthorizationRequiredError,
  type ChildrenRepository,
} from "./children";

const owner = parentId("parent-1");
const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
  gender: null,
};
const newChild = { firstName: "ليلى", ageYears: 4 as const, gender: null };

function makeRepository(): ChildrenRepository {
  return {
    ensureParent: vi.fn().mockResolvedValue(owner),
    list: vi.fn().mockResolvedValue([child]),
    get: vi.fn().mockResolvedValue(child),
    create: vi.fn().mockResolvedValue(child),
    update: vi.fn().mockResolvedValue(child),
    delete: vi.fn().mockResolvedValue(true),
  };
}

describe("children service", () => {
  let repository: ChildrenRepository;

  beforeEach(() => {
    repository = makeRepository();
  });

  it("scopes all operations through the resolved parent identity", async () => {
    const service = createChildrenService(repository, {
      consume: vi.fn().mockResolvedValue(true),
    });
    await expect(service.list(clerkUserId("clerk-user-1"))).resolves.toEqual([
      child,
    ]);
    expect(repository.list).toHaveBeenCalledWith(owner);

    await service.get(clerkUserId("clerk-user-1"), child.childId);
    expect(repository.get).toHaveBeenCalledWith(owner, child.childId);

    await service.create(clerkUserId("clerk-user-1"), newChild);
    expect(repository.create).toHaveBeenCalledWith(owner, newChild);

    await service.update(clerkUserId("clerk-user-1"), child.childId, {
      firstName: "نور",
    });
    expect(repository.update).toHaveBeenCalledWith(owner, child.childId, {
      firstName: "نور",
    });
  });

  it("fails closed for deletion without a valid Parent Gate token", async () => {
    const consume = vi.fn().mockResolvedValue(false);
    const service = createChildrenService(repository, { consume });

    await expect(
      service.delete(clerkUserId("clerk-user-1"), child.childId, undefined),
    ).rejects.toBeInstanceOf(DeleteAuthorizationRequiredError);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it("returns not-found for an unowned child without consuming a gate token", async () => {
    vi.mocked(repository.get).mockResolvedValueOnce(null);
    const consume = vi.fn().mockResolvedValue(true);
    const service = createChildrenService(repository, { consume });

    await expect(
      service.delete(clerkUserId("clerk-user-1"), "missing", "token"),
    ).resolves.toBe(false);
    expect(consume).not.toHaveBeenCalled();
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it("deletes an owned child with a valid gate token", async () => {
    const service = createChildrenService(repository, {
      consume: vi.fn().mockResolvedValue(true),
    });
    await expect(
      service.delete(clerkUserId("clerk-user-1"), child.childId, "token"),
    ).resolves.toBe(true);
    expect(repository.delete).toHaveBeenCalledWith(owner, child.childId);
  });

  it("propagates the five-child limit error from the repository", async () => {
    vi.mocked(repository.create).mockRejectedValueOnce(
      new ChildLimitReachedError(),
    );
    const service = createChildrenService(repository, {
      consume: vi.fn().mockResolvedValue(true),
    });
    await expect(
      service.create(clerkUserId("clerk-user-1"), newChild),
    ).rejects.toBeInstanceOf(ChildLimitReachedError);
  });
});
