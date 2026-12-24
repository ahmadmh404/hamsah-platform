import { describe, expect, it, vi } from "vitest";
import type { ClerkUserId, HomeRepository, ParentId } from "./home";
import { createGetHome, ParentResolutionError } from "./home";

function makeRepository(): HomeRepository {
  return {
    ensureParentForClerkUser: vi.fn().mockResolvedValue("parent-1" as ParentId),
    hasChildren: vi.fn().mockResolvedValue(false),
  };
}

describe("GetHome", () => {
  it("resolves the authenticated parent and returns first-run when no children exist", async () => {
    const repository = makeRepository();
    const getHome = createGetHome(repository);
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).resolves.toEqual({ isFirstRun: true });
    expect(repository.ensureParentForClerkUser).toHaveBeenCalledWith(
      "clerk-user-1",
    );
    expect(repository.hasChildren).toHaveBeenCalledWith("parent-1");
  });

  it("returns not first-run when the parent has children", async () => {
    const repository = makeRepository();
    vi.mocked(repository.hasChildren).mockResolvedValueOnce(true);
    const getHome = createGetHome(repository);
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).resolves.toEqual({ isFirstRun: false });
  });

  it("wraps unexpected failures in ParentResolutionError", async () => {
    const repository = makeRepository();
    vi.mocked(repository.ensureParentForClerkUser).mockRejectedValueOnce(
      new Error("private DB detail"),
    );
    const getHome = createGetHome(repository);
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).rejects.toBeInstanceOf(ParentResolutionError);
  });
});
