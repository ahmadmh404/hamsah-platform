import { describe, expect, it, vi } from "vitest";
import type { ClerkUserId, HomeRepository, ParentId } from "./home";
import {
  createGetHome,
  HomeChildNotFoundError,
  ParentResolutionError,
} from "./home";

const base = {
  isFirstRun: false,
  selectedChildId: "123e4567-e89b-42d3-a456-426614174000",
  activeSituation: null,
  checkIn: null,
  recent: [],
};
function makeRepository(): HomeRepository {
  return {
    ensureParentForClerkUser: vi.fn().mockResolvedValue("parent-1" as ParentId),
    loadHome: vi.fn().mockResolvedValue(base),
  };
}

describe("GetHome", () => {
  it("resolves the authenticated parent and forwards selected child and clock", async () => {
    const repository = makeRepository();
    const now = new Date("2026-12-20T10:00:00.000Z");
    const getHome = createGetHome(repository, () => now);
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).resolves.toEqual(base);
    expect(repository.loadHome).toHaveBeenCalledWith(
      "parent-1",
      undefined,
      now,
    );
  });
  it("preserves not-found and wraps unexpected failures", async () => {
    const repository = makeRepository();
    vi.mocked(repository.loadHome).mockRejectedValueOnce(
      new HomeChildNotFoundError(),
    );
    const getHome = createGetHome(repository);
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).rejects.toBeInstanceOf(HomeChildNotFoundError);
    vi.mocked(repository.loadHome).mockRejectedValueOnce(
      new Error("private DB detail"),
    );
    await expect(
      getHome.execute("clerk-user-1" as ClerkUserId),
    ).rejects.toBeInstanceOf(ParentResolutionError);
  });
});
