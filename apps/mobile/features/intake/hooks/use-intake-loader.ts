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
}: UseIntakeLoaderOptions): UseIntakeLoaderResult {
  const [phase, setPhase] = useState<IntakeLoadPhase>({ kind: "loading" });
  const token = useRef(0);

  const load = useCallback(() => {
    if (!child) return;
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
  }, [child, gateway]);

  useEffect(() => {
    if (!child) return;
    load();
    return () => {
      token.current += 1;
    };
  }, [child, load]);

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
