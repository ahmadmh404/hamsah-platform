import { describe, expect, it, vi } from "vitest";
import { clerkUserId, parentId } from "../../home/application/home";
import {
  createSettingsService,
  type ParentSettingsRecord,
  type SettingsRepository,
} from "./settings";

const owner = parentId("parent-1");
const record: ParentSettingsRecord = {
  email: null,
  theme: "system",
  reminderEnabled: true,
  reminderChannel: "local",
  quietStart: "21:00:00",
  quietEnd: "08:00:00",
};

function makeRepository(): SettingsRepository {
  return {
    ensureParent: vi.fn().mockResolvedValue(owner),
    getSettings: vi.fn().mockResolvedValue(record),
    updateSettings: vi.fn().mockResolvedValue({ ...record, theme: "dark" }),
  };
}

describe("settings service", () => {
  it("resolves the parent on every read and write", async () => {
    const repository = makeRepository();
    const service = createSettingsService(repository);

    await expect(service.get(clerkUserId("clerk-user-1"))).resolves.toEqual(
      record,
    );
    expect(repository.getSettings).toHaveBeenCalledWith(owner);

    await service.update(clerkUserId("clerk-user-1"), { theme: "dark" });
    expect(repository.updateSettings).toHaveBeenCalledWith(owner, {
      theme: "dark",
    });
  });
});
