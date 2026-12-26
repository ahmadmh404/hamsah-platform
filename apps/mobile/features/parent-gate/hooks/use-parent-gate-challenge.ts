import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ParentGateChallenge } from "@hamsa/contracts";
import { ApiError, type ClerkTokenGetter } from "@/lib/api/request";
import { startGateChallenge, verifyGateChallenge } from "../api";
import { buildGateViewState, initialGateState } from "../lib/view-model";
import {
  defaultGateTiming,
  type GateDialogState,
  type GateTiming,
} from "../types";

export interface UseParentGateChallengeResult extends GateDialogState {
  readonly locked: boolean;
  readonly choicesDisabled: boolean;
  readonly choose: (choiceIndex: number) => void;
  readonly retry: () => void;
}

/**
 * One gate attempt. The answer is verified by the API; this hook only shows
 * what it is told. After three wrong answers the API answers `locked`; the
 * choices stay off until the cooldown reaches zero, then a fresh challenge is
 * requested.
 */
export function useParentGateChallenge(
  getToken: ClerkTokenGetter,
  active: boolean,
  onPassed: (gateToken: string) => void,
  timing: GateTiming = defaultGateTiming,
): UseParentGateChallengeResult {
  const [state, setState] = useState<GateDialogState>(initialGateState);
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  const passedRef = useRef(onPassed);

  useEffect(() => {
    passedRef.current = onPassed;
  }, [onPassed]);

  // A fresh challenge is requested each time the dialog opens or the parent
  // retries; the query keeps the loading/ready/failed phase derived.
  const challengeQuery = useQuery({
    queryKey: ["gate", "challenge", attempt],
    queryFn: async () => {
      try {
        return await startGateChallenge(getToken);
      } catch (error) {
        if (error instanceof ApiError && error.code === "gate_cooldown") {
          const seconds = Number(error.fields?.cooldownSecondsRemaining ?? 0);
          return {
            challengeId: "",
            prompt: "",
            choices: [] as string[],
            attemptsRemaining: 0,
            cooldownSecondsRemaining: Number.isFinite(seconds) ? seconds : 0,
          } satisfies ParentGateChallenge;
        }
        throw error;
      }
    },
    enabled: active,
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });

  // Each open starts a brand new challenge and resets the local attempt state.
  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current) {
      busy.current = false;
      setState(initialGateState());
      setAttempt((n) => n + 1);
    }
    wasActive.current = active;
  }, [active]);

  const phase: GateDialogState["phase"] = !active
    ? "loading"
    : challengeQuery.isError
      ? "failed"
      : challengeQuery.data
        ? "ready"
        : "loading";

  // Adopt a newly arrived challenge into local state (the cooldown tick and
  // verify responses also write to the same state).
  const queryChallenge = challengeQuery.data;
  const appliedChallenge = useRef<ParentGateChallenge | null>(null);
  useEffect(() => {
    if (!queryChallenge || queryChallenge === appliedChallenge.current) return;
    appliedChallenge.current = queryChallenge;
    const hasChoices = queryChallenge.choices.length > 0;
    setState((current) => ({
      ...current,
      challenge: hasChoices ? queryChallenge : current.challenge,
      cooldownSeconds: queryChallenge.cooldownSecondsRemaining,
      verifying: false,
      wrong: false,
      checkFailed: false,
    }));
  }, [queryChallenge]);

  const locked = state.cooldownSeconds > 0;

  // Cooldown: count down once a second.
  useEffect(() => {
    if (!active || !locked) return undefined;
    const timer = setInterval(() => {
      setState((current) => ({
        ...current,
        cooldownSeconds: Math.max(0, current.cooldownSeconds - 1),
      }));
    }, timing.tickMs);
    return () => clearInterval(timer);
  }, [active, locked, timing.tickMs]);

  // When the cooldown ends the screen asks for a fresh challenge.
  const wasLocked = useRef(false);
  useEffect(() => {
    if (wasLocked.current && !locked && active) {
      wasLocked.current = locked;
      setAttempt((n) => n + 1);
      return;
    }
    wasLocked.current = locked;
  }, [locked, active]);

  const handleResult = useCallback(
    (result: {
      readonly status: "passed" | "wrong" | "locked";
      readonly gateToken?: string;
      readonly challenge?: ParentGateChallenge;
      readonly cooldownSecondsRemaining?: number;
    }) => {
      busy.current = false;
      if (result.status === "passed" && result.gateToken) {
        setState((current) => ({ ...current, verifying: false }));
        passedRef.current(result.gateToken);
        return;
      }
      setState((current) => ({
        ...current,
        verifying: false,
        challenge: result.challenge ?? current.challenge,
        wrong: result.status === "wrong",
        cooldownSeconds:
          result.cooldownSecondsRemaining ?? current.cooldownSeconds,
      }));
    },
    [],
  );

  const handleError = useCallback((error: unknown) => {
    busy.current = false;
    if (error instanceof ApiError && error.code === "gate_cooldown") {
      const seconds = Number(error.fields?.cooldownSecondsRemaining ?? 0);
      setState((current) => ({
        ...current,
        verifying: false,
        cooldownSeconds: Number.isFinite(seconds) ? seconds : 0,
      }));
      return;
    }
    setState((current) => ({
      ...current,
      verifying: false,
      checkFailed: true,
    }));
  }, []);

  const choose = useCallback(
    (choiceIndex: number) => {
      if (busy.current || !state.challenge || locked || phase !== "ready")
        return;
      busy.current = true;
      setState((current) => ({
        ...current,
        verifying: true,
        wrong: false,
        checkFailed: false,
      }));
      verifyGateChallenge(
        getToken,
        state.challenge.challengeId,
        choiceIndex,
      ).then((result) => {
        if (result.status === "passed") {
          handleResult(result);
          return;
        }
        if (result.status === "wrong") {
          handleResult({ status: "wrong", challenge: result.challenge });
          return;
        }
        handleResult({
          status: "locked",
          challenge: result.challenge,
          cooldownSecondsRemaining: result.cooldownSecondsRemaining,
        });
      }, handleError);
    },
    [getToken, handleError, handleResult, locked, phase, state.challenge],
  );

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const view = buildGateViewState({ ...state, phase });
  return {
    ...view,
    choose,
    retry,
  };
}
