import { z } from "zod";

export const ThemePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof ThemePreferenceSchema>;

export const ReminderChannelSchema = z.enum(["local", "none"]);
export type ReminderChannel = z.infer<typeof ReminderChannelSchema>;

/** 24 hour clock time, 00:00 to 23:59. */
export const ClockTimeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Time must use HH:mm from 00:00 to 23:59",
  );
export type ClockTime = z.infer<typeof ClockTimeSchema>;

export const QuietHoursSchema = z
  .strictObject({
    start: ClockTimeSchema,
    end: ClockTimeSchema,
  })
  .refine((value) => value.start !== value.end, {
    message: "Quiet hours must have a non empty window",
  });
export type QuietHours = z.infer<typeof QuietHoursSchema>;

export const ReminderSettingsSchema = z.strictObject({
  checkInReminderEnabled: z.boolean(),
  channel: ReminderChannelSchema,
  quietHours: QuietHoursSchema,
});
export type ReminderSettings = z.infer<typeof ReminderSettingsSchema>;

export const SettingsResponseSchema = z.strictObject({
  account: z.strictObject({
    email: z.string().nullable(),
  }),
  theme: ThemePreferenceSchema,
  reminders: ReminderSettingsSchema,
});
export type SettingsResponse = z.infer<typeof SettingsResponseSchema>;

const ReminderUpdateSchema = z
  .strictObject({
    checkInReminderEnabled: z.boolean().optional(),
    channel: ReminderChannelSchema.optional(),
    quietHours: QuietHoursSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one reminder field must be updated",
  });

export const UpdateSettingsRequestSchema = z
  .strictObject({
    theme: ThemePreferenceSchema.optional(),
    reminders: ReminderUpdateSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one settings field must be updated",
  });
export type UpdateSettingsRequest = z.infer<typeof UpdateSettingsRequestSchema>;

export const SettingsEmptyQuerySchema = z.strictObject({});
