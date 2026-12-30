import { useCallback, useEffect, useRef, useState } from "react";
import type { ParentGateChallenge } from "@hamsa/contracts";
import { ApiError, type ClerkTokenGetter } from "@/lib/api/request";
import { startGateChallenge } from "../api";

export type ParentGateLoadPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | {
      readonly kind: "ready";
      readonly challenge: ParentGateChallenge;
      /** Set when the API answered with a cooldown instead of a fresh challenge. */
      readonly cooldownSeconds: number | null;
    };

export interface UseParentGateLoaderOptions {
  readonly active: boolean;
  readonly getToken: ClerkTokenGetter;
  /** Bump to request a fresh challenge (open, retry, or after a cooldown ends). */
  readonly attempt: number;
}

export interface UseParentGateLoaderResult {
  readonly phase: ParentGateLoadPhase;
  readonly retry: () => void;
}

function isCooldown(error: unknown): boolean {
  return error instanceof ApiError && error.code === "gate_cooldown";
}

function cooldownTemplate(seconds: number): ParentGateChallenge {
  return {
    challengeId: "",
    prompt: "",
    choices: [],
    attemptsRemaining: 0,
    cooldownSecondsRemaining: seconds,
  };
}

/**
 * Loads one gate challenge while the dialog is active. A cooldown answer is
 * not an error: it becomes a ready phase with an empty challenge and its
 * remaining seconds. Any other failure is a calm retry. Stale responses are
 * ignored.
 */
export function useParentGateLoader({
  active,
  getToken,
  attempt,
}: UseParentGateLoaderOptions): UseParentGateLoaderResult {
  const [phase, setPhase] = useState<ParentGateLoadPhase>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const token = useRef(0);
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  useEffect(() => {
    if (!active) return undefined;
    const id = ++token.current;
    startGateChallenge(getTokenRef.current).then(
      (challenge) => {
        if (id !== token.current) return;
        setPhase({ kind: "ready", challenge, cooldownSeconds: null });
      },
      (error: unknown) => {
        if (id !== token.current) return;
        if (isCooldown(error)) {
          const seconds = Number(
            (error as ApiError).fields?.cooldownSecondsRemaining ?? 0,
          );
          const safe = Number.isFinite(seconds) ? seconds : 0;
          setPhase({
            kind: "ready",
            challenge: cooldownTemplate(safe),
            cooldownSeconds: safe,
          });
          return;
        }
        setPhase({ kind: "load_error" });
      },
    );
    return () => {
      token.current += 1;
    };
  }, [active, attempt, reload]);

  const retry = useCallback(() => {
    setPhase({ kind: "loading" });
    setReload((n) => n + 1);
  }, []);

  return { phase, retry };
}
