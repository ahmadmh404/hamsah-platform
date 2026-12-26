import { createContext, useContext } from "react";
import type { ThemePreference } from "@hamsa/contracts";

export interface AppThemeContextValue {
  readonly preference: ThemePreference;
}

export const AppThemeContext = createContext<AppThemeContextValue | null>(null);

// One tiny external store holds the in-session theme override so the settings
// sheet can apply a change app wide at once, with no effect-driven setState.
let sessionPreference: ThemePreference | null = null;
const listeners = new Set<() => void>();

export function subscribeToSessionTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setSessionThemePreference(
  preference: ThemePreference | null,
): void {
  sessionPreference = preference;
  for (const listener of listeners) listener();
}

export function getSessionThemePreference(): ThemePreference | null {
  return sessionPreference;
}

/** Reads the current app theme preference. */
export function useAppTheme(): AppThemeContextValue {
  const value = useContext(AppThemeContext);
  if (!value) throw new Error("AppThemeProvider is missing");
  return value;
}
