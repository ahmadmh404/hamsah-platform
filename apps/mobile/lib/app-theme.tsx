import { useSyncExternalStore, type PropsWithChildren } from "react";
import { useAuth } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";
import type { ThemePreference } from "@hamsa/contracts";
import { HamsahThemeProvider } from "@/design/theme";
import type { ColorScheme } from "@/design/tokens";
import { fetchSettings } from "@/features/settings/api";
import {
  AppThemeContext,
  getSessionThemePreference,
  subscribeToSessionTheme,
} from "./app-theme-store";

/**
 * Resolves the saved theme preference app wide: `light` or `dark` directly,
 * `system` from the device scheme. Falls back to the device scheme while
 * signed out or before the preference loads.
 */
export function AppThemeProvider({ children }: PropsWithChildren) {
  const { isLoaded, isSignedIn, getToken, userId } = useAuth();
  const signedIn = isLoaded && Boolean(isSignedIn);
  const sessionOverride = useSyncExternalStore(
    subscribeToSessionTheme,
    getSessionThemePreference,
    getSessionThemePreference,
  );

  const settingsQuery = useQuery({
    queryKey: ["settings", userId ?? "signed-out"],
    queryFn: () => fetchSettings(getToken),
    enabled: signedIn,
    gcTime: 0,
    staleTime: 0,
  });

  const preference: ThemePreference = signedIn
    ? sessionOverride
      ? sessionOverride
      : settingsQuery.data
        ? settingsQuery.data.theme
        : "system"
    : "system";

  const scheme: ColorScheme | undefined =
    preference === "system" ? undefined : preference;

  return (
    <AppThemeContext.Provider value={{ preference }}>
      <HamsahThemeProvider scheme={scheme}>{children}</HamsahThemeProvider>
    </AppThemeContext.Provider>
  );
}
