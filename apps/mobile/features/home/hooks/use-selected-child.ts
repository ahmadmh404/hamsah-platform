import { useCallback, useSyncExternalStore, useEffect } from "react";
import {
  clearLoadedSelectedChild,
  clearSelectedChild,
  getSelectedChild,
  loadSelectedChild,
  selectChild,
  subscribeToSelectedChild,
} from "@/lib/selected-child-store";

export interface UseSelectedChildResult {
  /** The persisted child id, or null when none is stored for this user. */
  readonly selectedChildId: string | null;
  /** False until the stored id for this user has been read. */
  readonly ready: boolean;
  readonly setSelectedChildId: (childId: string | null) => void;
  readonly clearLoaded: () => void;
  readonly clearSession: (sessionKey: string | null) => void;
}

/**
 * The parent's selected child, persisted per signed-in user so it survives
 * route remounts and app reloads. Reads the module store synchronously and
 * starts the one-time load for the given session.
 */
export function useSelectedChild(
  sessionKey: string,
  enabled: boolean,
): UseSelectedChildResult {
  const entry = useSyncExternalStore(
    subscribeToSelectedChild,
    getSelectedChild,
    getSelectedChild,
  );

  useEffect(() => {
    if (!enabled) return;
    void loadSelectedChild(sessionKey);
  }, [enabled, sessionKey]);

  const setSelectedChildId = useCallback((childId: string | null) => {
    selectChild(childId);
  }, []);

  const clearLoaded = useCallback(() => {
    clearLoadedSelectedChild();
  }, []);

  const clearSession = useCallback((sessionKey: string | null) => {
    clearSelectedChild(sessionKey);
  }, []);

  return {
    selectedChildId: entry.childId,
    ready: entry.status === "ready",
    setSelectedChildId,
    clearLoaded,
    clearSession,
  };
}
