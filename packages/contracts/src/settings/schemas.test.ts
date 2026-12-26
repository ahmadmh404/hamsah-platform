import {
  SettingsEmptyQuerySchema,
  SettingsResponseSchema,
  UpdateSettingsRequestSchema,
} from "./schemas";

const validSettings = {
  account: { email: null },
  theme: "system" as const,
  reminders: {
    checkInReminderEnabled: true,
    channel: "local" as const,
    quietHours: { start: "21:00", end: "08:00" },
  },
};

describe("settings contracts", () => {
  it("accepts the documented settings response and rejects extra fields", () => {
    expect(SettingsResponseSchema.safeParse(validSettings).success).toBe(true);
    expect(
      SettingsResponseSchema.safeParse({ ...validSettings, parentId: "x" })
        .success,
    ).toBe(false);
    expect(
      SettingsResponseSchema.safeParse({
        ...validSettings,
        reminders: { ...validSettings.reminders, channel: "push" },
      }).success,
    ).toBe(false);
  });

  it("accepts strict partial updates and rejects empty or unknown keys", () => {
    expect(
      UpdateSettingsRequestSchema.safeParse({ theme: "dark" }).success,
    ).toBe(true);
    expect(
      UpdateSettingsRequestSchema.safeParse({
        reminders: { checkInReminderEnabled: false },
      }).success,
    ).toBe(true);
    expect(
      UpdateSettingsRequestSchema.safeParse({
        reminders: { quietHours: { start: "22:00", end: "06:00" } },
      }).success,
    ).toBe(true);
    expect(UpdateSettingsRequestSchema.safeParse({}).success).toBe(false);
    expect(
      UpdateSettingsRequestSchema.safeParse({ reminders: {} }).success,
    ).toBe(false);
    expect(
      UpdateSettingsRequestSchema.safeParse({ theme: "dark", parentId: "x" })
        .success,
    ).toBe(false);
  });

  it("rejects invalid times, zero length quiet hours, and unknown channels", () => {
    expect(
      UpdateSettingsRequestSchema.safeParse({
        reminders: { quietHours: { start: "24:00", end: "08:00" } },
      }).success,
    ).toBe(false);
    expect(
      UpdateSettingsRequestSchema.safeParse({
        reminders: { quietHours: { start: "21:00", end: "21:00" } },
      }).success,
    ).toBe(false);
    expect(
      UpdateSettingsRequestSchema.safeParse({
        reminders: { channel: "email" },
      }).success,
    ).toBe(false);
  });

  it("rejects any query keys on settings reads", () => {
    expect(SettingsEmptyQuerySchema.safeParse({}).success).toBe(true);
    expect(SettingsEmptyQuerySchema.safeParse({ parentId: "x" }).success).toBe(
      false,
    );
  });
});
