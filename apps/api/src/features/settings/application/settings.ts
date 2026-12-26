import type {
  ReminderChannel,
  ThemePreference,
  UpdateSettingsRequest,
} from "@hamsa/contracts";
import type { ClerkUserId, ParentId } from "../../home/application/home";

export interface ParentSettingsRecord {
  readonly email: string | null;
  readonly theme: ThemePreference;
  readonly reminderEnabled: boolean;
  readonly reminderChannel: ReminderChannel;
  readonly quietStart: string;
  readonly quietEnd: string;
}

export type SettingsChanges = UpdateSettingsRequest;

export interface SettingsRepository {
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>;
  getSettings(parentId: ParentId): Promise<ParentSettingsRecord | null>;
  updateSettings(
    parentId: ParentId,
    changes: SettingsChanges,
  ): Promise<ParentSettingsRecord | null>;
}

export class SettingsParentError extends Error {
  constructor(cause: unknown) {
    super("Unable to resolve parent settings", { cause });
    this.name = "SettingsParentError";
  }
}

export function createSettingsService(repository: SettingsRepository) {
  return {
    get: async (clerkId: ClerkUserId) => {
      const parent = await repository.ensureParent(clerkId);
      const settings = await repository.getSettings(parent);
      if (!settings) throw new SettingsParentError("Missing parent row");
      return settings;
    },
    update: async (clerkId: ClerkUserId, changes: SettingsChanges) => {
      const parent = await repository.ensureParent(clerkId);
      const settings = await repository.updateSettings(parent, changes);
      if (!settings) throw new SettingsParentError("Missing parent row");
      return settings;
    },
  };
}

export type SettingsService = ReturnType<typeof createSettingsService>;
