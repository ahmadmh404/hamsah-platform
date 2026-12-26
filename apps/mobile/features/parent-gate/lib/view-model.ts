import type { ParentGateChallenge } from "@hamsa/contracts";
import type { GateDialogState } from "../types";

/**
 * Derives the pure gate view state from the latest server challenge and the
 * local cooldown tick. The server stays the authority: the countdown only
 * mirrors `cooldownSecondsRemaining` once per second.
 */
export function buildGateViewState(input: {
  readonly phase: GateDialogState["phase"];
  readonly challenge: ParentGateChallenge | null;
  readonly verifying: boolean;
  readonly wrong: boolean;
  readonly checkFailed: boolean;
  readonly cooldownSeconds: number;
}): GateDialogState & {
  readonly locked: boolean;
  readonly choicesDisabled: boolean;
} {
  const locked = input.cooldownSeconds > 0;
  const choicesDisabled = locked || input.verifying || input.phase !== "ready";
  return {
    phase: input.phase,
    challenge: input.challenge,
    verifying: input.verifying,
    wrong: input.wrong,
    checkFailed: input.checkFailed,
    cooldownSeconds: input.cooldownSeconds,
    locked,
    choicesDisabled,
  };
}

export function initialGateState(): GateDialogState {
  return {
    phase: "loading",
    challenge: null,
    verifying: false,
    wrong: false,
    checkFailed: false,
    cooldownSeconds: 0,
  };
}
