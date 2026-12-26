import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { relations } from "../../../db/schema/relations";
import type { ClerkUserId } from "../../home/application/home";
import { createSettingsService } from "../application/settings";
import { createSettingsRepository } from "./repository";

let pg: PGlite;
let service: ReturnType<typeof createSettingsService>;

beforeAll(async () => {
  pg = new PGlite();
  const migration = await readFile(
    resolve(
      process.cwd(),
      "migrations/20261219150402_model_v1_baseline/migration.sql",
    ),
    "utf8",
  );
  await pg.exec(migration.replaceAll("--> statement-breakpoint", ""));
  const database = drizzle({ client: pg, relations } as never);
  service = createSettingsService(
    createSettingsRepository(
      database as unknown as Parameters<typeof createSettingsRepository>[0],
    ),
  );
}, 30000);

afterEach(async () => {
  await pg.query("TRUNCATE parents CASCADE");
});

afterAll(async () => {
  await pg.close();
});

const asUser = (value: string) => value as ClerkUserId;

describe("settings integration", () => {
  it("returns defaults for a new parent and persists partial updates", async () => {
    const user = asUser("clerk-user-a");
    const defaults = await service.get(user);
    expect(defaults).toEqual({
      email: null,
      theme: "system",
      reminderEnabled: true,
      reminderChannel: "local",
      quietStart: "21:00",
      quietEnd: "08:00",
    });

    await service.update(user, { theme: "dark" });
    await service.update(user, {
      reminders: {
        checkInReminderEnabled: false,
        channel: "none",
        quietHours: { start: "22:00", end: "06:00" },
      },
    });
    expect(await service.get(user)).toEqual({
      email: null,
      theme: "dark",
      reminderEnabled: false,
      reminderChannel: "none",
      quietStart: "22:00",
      quietEnd: "06:00",
    });
  });

  it("scopes updates to the authenticated parent only", async () => {
    const alice = asUser("clerk-user-alice");
    const bob = asUser("clerk-user-bob");
    await service.update(bob, { theme: "dark" });

    const aliceDefaults = await service.get(alice);
    expect(aliceDefaults.theme).toBe("system");

    await service.update(alice, { theme: "light" });
    expect((await service.get(alice)).theme).toBe("light");
    expect((await service.get(bob)).theme).toBe("dark");
  });
});
