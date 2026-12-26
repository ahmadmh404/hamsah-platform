import type { ParentGateChallenge } from "@hamsa/contracts";

export type GatePhase = "loading" | "ready" | "failed";

export interface GateTiming {
  /** One cooldown second. */
  readonly tickMs: number;
}

export const defaultGateTiming: GateTiming = { tickMs: 1000 };

export interface GateDialogState {
  readonly phase: GatePhase;
  readonly challenge: ParentGateChallenge | null;
  readonly verifying: boolean;
  /** True after a wrong answer, until the next answer. */
  readonly wrong: boolean;
  /** True when the last answer could not be checked (network). */
  readonly checkFailed: boolean;
  readonly cooldownSeconds: number;
}
