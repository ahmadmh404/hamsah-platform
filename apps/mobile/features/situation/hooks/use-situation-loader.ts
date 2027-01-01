import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/request";
import { isSafetyNotFound } from "@/features/safety/api";
import type { SituationLoader, SituationPhase } from "../types";

export interface UseSituationLoaderOptions {
  readonly conversationId: string;
  readonly loader: SituationLoader;
}

export interface UseSituationLoaderResult {
  readonly phase: SituationPhase;
  readonly retry: () => void;
}

/**
 * Loads the minimal read for one conversation: guidance and story states land
 * here in feature 9. A 404 becomes `not_found`; a failure becomes a calm
 * retryable `load_error`. Stale responses are ignored and the load cleans up
 * on unmount.
 */
export function useSituationLoader({
  conversationId,
  loader,
}: UseSituationLoaderOptions): UseSituationLoaderResult {
  const [phase, setPhase] = useState<SituationPhase>({ kind: "loading" });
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

  return { phase, retry };
}
