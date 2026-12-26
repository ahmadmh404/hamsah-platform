import {
  SettingsEmptyQuerySchema,
  SettingsResponseSchema,
  UpdateSettingsRequestSchema,
  type SettingsResponse,
} from "@hamsa/contracts";
import { Hono } from "hono";
import { ValidationError } from "../../../errors";
import { getAuth } from "../../../middleware/clerk";
import { clerkUserId } from "../../home/application/home";
import type {
  ParentSettingsRecord,
  SettingsService,
} from "../application/settings";

function toResponse(record: ParentSettingsRecord): SettingsResponse {
  return SettingsResponseSchema.parse({
    account: { email: record.email },
    theme: record.theme,
    reminders: {
      checkInReminderEnabled: record.reminderEnabled,
      channel: record.reminderChannel,
      quietHours: { start: record.quietStart, end: record.quietEnd },
    },
  });
}

export function createSettingsRoutes(service: SettingsService) {
  return new Hono()
    .get("/", async (c) => {
      if (!SettingsEmptyQuerySchema.safeParse(c.req.query()).success)
        throw new ValidationError();
      const record = await service.get(clerkUserId(getAuth(c).userId));
      return c.json(toResponse(record), 200);
    })
    .patch("/", async (c) => {
      const input = UpdateSettingsRequestSchema.safeParse(
        await c.req.json().catch(() => undefined),
      );
      if (!input.success) throw new ValidationError();
      const record = await service.update(
        clerkUserId(getAuth(c).userId),
        input.data,
      );
      return c.json(toResponse(record), 200);
    });
}
