import type { Settings } from "../types";

/**
 * Applies one optimistic change to the settings view model and returns the
 * measure to roll it back if the save fails with no newer change to the same
 * field.
 */
export function applyTheme(
  settings: Settings,
  theme: Settings["theme"],
): Settings {
  return { ...settings, theme };
}

export function revertTheme(settings: Settings, previous: Settings): Settings {
  return { ...settings, theme: previous.theme };
}

export function applyReminderEnabled(
  settings: Settings,
  enabled: boolean,
): Settings {
  return {
    ...settings,
    reminders: { ...settings.reminders, checkInReminderEnabled: enabled },
  };
}

export function revertReminderEnabled(
  settings: Settings,
  previous: Settings,
): Settings {
  return {
    ...settings,
    reminders: {
      ...settings.reminders,
      checkInReminderEnabled: previous.reminders.checkInReminderEnabled,
    },
  };
}

export function applyChannel(
  settings: Settings,
  channel: Settings["reminders"]["channel"],
): Settings {
  return { ...settings, reminders: { ...settings.reminders, channel } };
}

export function revertChannel(
  settings: Settings,
  previous: Settings,
): Settings {
  return {
    ...settings,
    reminders: { ...settings.reminders, channel: previous.reminders.channel },
  };
}

export function applyQuietHours(
  settings: Settings,
  quietHours: Settings["reminders"]["quietHours"],
): Settings {
  return {
    ...settings,
    reminders: { ...settings.reminders, quietHours },
  };
}

export function revertQuietHours(
  settings: Settings,
  previous: Settings,
): Settings {
  return {
    ...settings,
    reminders: {
      ...settings.reminders,
      quietHours: previous.reminders.quietHours,
    },
  };
}

/** True when the preset equals the currently saved quiet hours. */
export function isQuietHoursSelected(
  settings: Settings,
  preset: Settings["reminders"]["quietHours"],
): boolean {
  return (
    settings.reminders.quietHours.start === preset.start &&
    settings.reminders.quietHours.end === preset.end
  );
}
