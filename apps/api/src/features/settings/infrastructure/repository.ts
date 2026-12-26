import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { parents } from "../../../db/schema";
import { relations } from "../../../db/schema/relations";
import { parentId } from "../../home/application/home";
import type {
  ParentSettingsRecord,
  SettingsChanges,
  SettingsRepository,
} from "../application/settings";

type SettingsDatabase = NodePgDatabase<typeof relations>;

/** Postgres time columns return `HH:mm:ss`; the wire contract uses `HH:mm`. */
function toClockTime(value: string): string {
  return value.slice(0, 5);
}

export function createSettingsRepository(
  database: SettingsDatabase,
): SettingsRepository {
  const columns = {
    email: parents.email,
    theme: parents.theme,
    reminderEnabled: parents.reminderEnabled,
    reminderChannel: parents.reminderChannel,
    quietStart: parents.quietStart,
    quietEnd: parents.quietEnd,
  };

  const map = (row: {
    email: string | null;
    theme: "light" | "dark" | "system";
    reminderEnabled: boolean;
    reminderChannel: "local" | "none";
    quietStart: string;
    quietEnd: string;
  }): ParentSettingsRecord => ({
    email: row.email,
    theme: row.theme,
    reminderEnabled: row.reminderEnabled,
    reminderChannel: row.reminderChannel,
    quietStart: toClockTime(row.quietStart),
    quietEnd: toClockTime(row.quietEnd),
  });

  return {
    async ensureParent(clerkUserId) {
      const inserted = await database
        .insert(parents)
        .values({ clerkUserId })
        .onConflictDoNothing({ target: parents.clerkUserId })
        .returning({ id: parents.id });
      const createdId = inserted[0]?.id;
      if (createdId) return parentId(createdId);
      const existing = await database
        .select({ id: parents.id })
        .from(parents)
        .where(eq(parents.clerkUserId, clerkUserId))
        .limit(1);
      const id = existing[0]?.id;
      if (!id) throw new Error("Parent upsert did not return or find a parent");
      return parentId(id);
    },

    async getSettings(ownerId) {
      const rows = await database
        .select(columns)
        .from(parents)
        .where(eq(parents.id, ownerId))
        .limit(1);
      const row = rows[0];
      return row ? map(row) : null;
    },

    async updateSettings(ownerId, changes: SettingsChanges) {
      const patch: {
        updatedAt: Date;
        theme?: "light" | "dark" | "system";
        reminderEnabled?: boolean;
        reminderChannel?: "local" | "none";
        quietStart?: string;
        quietEnd?: string;
      } = { updatedAt: new Date() };
      if (changes.theme !== undefined) patch.theme = changes.theme;
      if (changes.reminders?.checkInReminderEnabled !== undefined)
        patch.reminderEnabled = changes.reminders.checkInReminderEnabled;
      if (changes.reminders?.channel !== undefined)
        patch.reminderChannel = changes.reminders.channel;
      if (changes.reminders?.quietHours !== undefined) {
        patch.quietStart = changes.reminders.quietHours.start;
        patch.quietEnd = changes.reminders.quietHours.end;
      }
      const rows = await database
        .update(parents)
        .set(patch)
        .where(eq(parents.id, ownerId))
        .returning(columns);
      const row = rows[0];
      return row ? map(row) : null;
    },
  };
}
