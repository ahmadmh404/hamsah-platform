import { useCallback, useEffect, useRef, useState } from "react";
import type { ChildSummary, IntakeDraftPayload } from "@hamsa/contracts";
import type { IntakeGateway } from "../types";

export type IntakeLoadPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | {
      readonly kind: "ready";
      readonly saved: IntakeDraftPayload | null;
    };

export interface UseIntakeLoaderOptions {
  readonly child: ChildSummary | null;
  readonly gateway: IntakeGateway;
  /**
   * When true, Home asked for a brand new situation (`fresh=1`). The wizard
   * ignores any stored draft and drops it so the old answers never reappear.
   */
  readonly fresh?: boolean;
}

export interface UseIntakeLoaderResult {
  readonly phase: IntakeLoadPhase;
  readonly retry: () => void;
  readonly startFresh: () => void;
}

/**
 * Loads the child's draft once the child is resolved. A load failure shows a
 * calm retry with an option to start fresh (empty draft at the child's age).
 * Stale load responses are ignored.
 */
export function useIntakeLoader({
  child,
  gateway,
  fresh = false,
}: UseIntakeLoaderOptions): UseIntakeLoaderResult {
  const [phase, setPhase] = useState<IntakeLoadPhase>(() =>
    fresh ? { kind: "ready", saved: null } : { kind: "loading" },
  );
  const token = useRef(0);

  const load = useCallback(() => {
    if (!child) return;
    if (fresh) return;
    const id = ++token.current;
    gateway.loadDraft().then(
      (saved) => {
        if (id !== token.current) return;
        setPhase({ kind: "ready", saved });
      },
      () => {
        if (id !== token.current) return;
        setPhase({ kind: "load_error" });
      },
    );
  }, [child, gateway, fresh]);

  useEffect(() => {
    if (!child) return;
    // A fresh start drops any stored draft once; a delete failure must not
    // block the parent from starting a new situation.
    if (fresh) {
      gateway.deleteDraft().catch(() => undefined);
      return;
    }
    load();
    return () => {
      token.current += 1;
    };
  }, [child, gateway, fresh, load]);

  const retry = useCallback(() => {
    setPhase({ kind: "loading" });
    load();
  }, [load]);

  const startFresh = useCallback(() => {
    token.current += 1;
    setPhase({ kind: "ready", saved: null });
  }, []);

  return { phase, retry, startFresh };
}
