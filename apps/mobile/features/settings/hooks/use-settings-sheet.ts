import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";
import type { ChildSummary, QuietHours } from "@hamsa/contracts";
import { fetchChildren } from "@/features/children/api";
import { setSessionThemePreference } from "@/lib/app-theme-store";
import { fetchSettings, updateSettings } from "../api";
import {
  applyChannel,
  applyQuietHours,
  applyReminderEnabled,
  applyTheme,
  revertChannel,
  revertQuietHours,
  revertReminderEnabled,
  revertTheme,
} from "../lib/view-model";
import type { Settings, SettingsField, SettingsPhase } from "../types";

export interface UseSettingsSheetResult {
  readonly phase: SettingsPhase;
  readonly settings: Settings | null;
  readonly children: readonly ChildSummary[];
  readonly canAddChild: boolean;
  /** True after a change could not be saved and was put back. Cleared by the next change. */
  readonly saveFailed: boolean;
  readonly setTheme: (theme: Settings["theme"]) => void;
  readonly setReminderEnabled: (enabled: boolean) => void;
  readonly setChannel: (channel: Settings["reminders"]["channel"]) => void;
  readonly setQuietHours: (hours: QuietHours) => void;
  readonly retryLoad: () => void;
}

const MAX_CHILDREN = 5;

/**
 * Loads settings and the children list, then applies each preference
 * optimistically with per field sequencing: a failed save rolls back only
 * that field, and only when no newer change to the same field exists.
 */
export function useSettingsSheet(): UseSettingsSheetResult {
  const { getToken, userId } = useAuth();
  const sessionKey = userId ?? "signed-out";
  const [attempt, setAttempt] = useState(0);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const mounted = useRef(true);
  const sequence = useRef<Record<SettingsField, number>>({
    theme: 0,
    enabled: 0,
    channel: 0,
    quietHours: 0,
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const settingsQuery = useQuery({
    queryKey: ["settings", sessionKey, "sheet", attempt],
    queryFn: () => fetchSettings(getToken),
  });
  const childrenQuery = useQuery({
    queryKey: ["children", sessionKey],
    queryFn: () => fetchChildren(getToken),
  });

  const loadedSettings = settingsQuery.data ?? null;
  const currentSettings = settings ?? loadedSettings;
  const phase: SettingsPhase = settingsQuery.isError
    ? "failed"
    : loadedSettings
      ? "ready"
      : "loading";

  const change = useCallback(
    (
      field: SettingsField,
      apply: (s: Settings) => Settings,
      revert: (s: Settings, previous: Settings) => Settings,
      patch: Parameters<typeof updateSettings>[1],
    ) => {
      if (!currentSettings) return;
      const previous = currentSettings;
      const id = ++sequence.current[field];
      setSaveFailed(false);
      setSettings(apply(previous));
      updateSettings(getToken, patch).then(
        (saved) => {
          if (!mounted.current) return;
          if (field === "theme") setSessionThemePreference(saved.theme);
        },
        () => {
          if (!mounted.current || id !== sequence.current[field]) return;
          setSettings((current) =>
            current ? revert(current, previous) : current,
          );
          if (field === "theme") setSessionThemePreference(previous.theme);
          setSaveFailed(true);
        },
      );
    },
    [currentSettings, getToken],
  );

  const setTheme = useCallback(
    (theme: Settings["theme"]) => {
      // Apply the theme app wide at once; the optimistic state below keeps the
      // sheet in sync and a failed save rolls both back.
      setSessionThemePreference(theme);
      change("theme", (s) => applyTheme(s, theme), revertTheme, { theme });
    },
    [change],
  );

  const setReminderEnabled = useCallback(
    (enabled: boolean) => {
      change(
        "enabled",
        (s) => applyReminderEnabled(s, enabled),
        revertReminderEnabled,
        { reminders: { checkInReminderEnabled: enabled } },
      );
    },
    [change],
  );

  const setChannel = useCallback(
    (channel: Settings["reminders"]["channel"]) => {
      change("channel", (s) => applyChannel(s, channel), revertChannel, {
        reminders: { channel },
      });
    },
    [change],
  );

  const setQuietHours = useCallback(
    (quietHours: QuietHours) => {
      change(
        "quietHours",
        (s) => applyQuietHours(s, quietHours),
        revertQuietHours,
        { reminders: { quietHours } },
      );
    },
    [change],
  );

  const retryLoad = useCallback(() => setAttempt((n) => n + 1), []);

  const children = childrenQuery.data?.items ?? [];

  return {
    phase,
    settings: currentSettings,
    children,
    canAddChild: children.length < MAX_CHILDREN,
    saveFailed,
    setTheme,
    setReminderEnabled,
    setChannel,
    setQuietHours,
    retryLoad,
  };
}
