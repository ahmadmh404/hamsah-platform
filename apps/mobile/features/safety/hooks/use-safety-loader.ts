import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/lib/api/request";
import { isSafetyNotFound } from "../api";
import { buildSafetyViewModel, type SafetyViewModel } from "../lib/view-model";
import type { SafetyLoader, SafetyRead } from "../types";

export type SafetyPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | { readonly kind: "not_found" }
  | { readonly kind: "ready"; readonly read: SafetyRead };

export interface UseSafetyLoaderOptions {
  readonly conversationId: string;
  readonly loader: SafetyLoader;
}

export interface UseSafetyLoaderResult {
  readonly phase: SafetyPhase;
  readonly model: SafetyViewModel;
  readonly retry: () => void;
}

/**
 * Loads the safety read for one conversation. A 404 becomes `not_found`; any
 * other failure becomes a calm retryable `load_error`. Stale responses are
 * ignored and the load cleans up on unmount.
 */
export function useSafetyLoader({
  conversationId,
  loader,
}: UseSafetyLoaderOptions): UseSafetyLoaderResult {
  const [phase, setPhase] = useState<SafetyPhase>({ kind: "loading" });
  const token = useRef(0);

  const load = useCallback(() => {
    const id = ++token.current;
    loader(conversationId).then(
      (read) => {
        if (id !== token.current) return;
        setPhase({ kind: "ready", read });
      },
      (error: unknown) => {
        if (id !== token.current) return;
        const notFound =
          isSafetyNotFound(error) ||
          (error instanceof ApiError && error.status === 404);
        setPhase({ kind: notFound ? "not_found" : "load_error" });
      },
    );
  }, [conversationId, loader]);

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

  const model = useMemo(() => buildSafetyViewModel(phase), [phase]);
  return { phase, model, retry };
}
