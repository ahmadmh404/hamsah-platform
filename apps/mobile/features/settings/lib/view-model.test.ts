import {
  applyChannel,
  applyQuietHours,
  applyReminderEnabled,
  applyTheme,
  isQuietHoursSelected,
  revertChannel,
  revertQuietHours,
  revertReminderEnabled,
  revertTheme,
} from "../lib/view-model";
import type { Settings } from "../types";

const base: Settings = {
  account: { email: "parent@example.com" },
  theme: "system",
  reminders: {
    checkInReminderEnabled: true,
    channel: "local",
    quietHours: { start: "21:00", end: "07:00" },
  },
};

describe("settings view model", () => {
  it("applies and reverts one field without touching the others", () => {
    const themed = applyTheme(base, "dark");
    expect(themed.theme).toBe("dark");
    expect(themed.reminders).toEqual(base.reminders);
    expect(revertTheme(themed, base).theme).toBe("system");

    const disabled = applyReminderEnabled(base, false);
    expect(disabled.reminders.checkInReminderEnabled).toBe(false);
    expect(
      revertReminderEnabled(disabled, base).reminders.checkInReminderEnabled,
    ).toBe(true);

    const channel = applyChannel(base, "none");
    expect(channel.reminders.channel).toBe("none");
    expect(revertChannel(channel, base).reminders.channel).toBe("local");

    const quiet = applyQuietHours(base, { start: "22:00", end: "06:00" });
    expect(quiet.reminders.quietHours).toEqual({
      start: "22:00",
      end: "06:00",
    });
    expect(revertQuietHours(quiet, base).reminders.quietHours).toEqual({
      start: "21:00",
      end: "07:00",
    });
  });

  it("marks the matching quiet hours preset as selected", () => {
    expect(isQuietHoursSelected(base, { start: "21:00", end: "07:00" })).toBe(
      true,
    );
    expect(isQuietHoursSelected(base, { start: "22:00", end: "06:00" })).toBe(
      false,
    );
  });
});
