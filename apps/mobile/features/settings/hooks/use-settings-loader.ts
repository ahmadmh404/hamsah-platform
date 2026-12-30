import { useCallback, useEffect, useRef, useState } from "react";
import type { ChildSummary } from "@hamsa/contracts";
import type { ClerkTokenGetter } from "@/lib/api/request";
import { fetchChildren } from "@/features/children/api";
import { fetchSettings } from "../api";
import type { Settings } from "../types";

export type SettingsLoadPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | {
      readonly kind: "ready";
      readonly settings: Settings;
      readonly children: readonly ChildSummary[];
    };

export interface UseSettingsLoaderResult {
  readonly phase: SettingsLoadPhase;
  readonly retry: () => void;
}

/**
 * Loads settings and the children list for the settings sheet. A load failure
 * shows a calm retry. Stale load responses are ignored.
 */
export function useSettingsLoader(
  getToken: ClerkTokenGetter,
): UseSettingsLoaderResult {
  const [phase, setPhase] = useState<SettingsLoadPhase>({ kind: "loading" });
  const token = useRef(0);
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const load = useCallback(() => {
    const id = ++token.current;
    Promise.all([
      fetchSettings(getTokenRef.current),
      fetchChildren(getTokenRef.current),
    ]).then(
      ([settings, children]) => {
        if (id !== token.current) return;
        setPhase({ kind: "ready", settings, children: children.items });
      },
      () => {
        if (id !== token.current) return;
        setPhase({ kind: "load_error" });
      },
    );
  }, []);

  useEffect(() => {
    load();
    return () => {
      token.current += 1;
    };
  }, [load]);

  const retry = useCallback(() => {
    setPhase({ kind: "loading" });
    load();
  }, [load]);

  return { phase, retry };
}
