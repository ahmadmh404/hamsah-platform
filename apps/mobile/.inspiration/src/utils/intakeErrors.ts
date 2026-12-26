import type { IntakeFailureKind } from "../types/intake";

export class IntakeSubmitError extends Error {
  readonly kind: IntakeFailureKind;

  constructor(kind: IntakeFailureKind) {
    super(kind);
    this.name = "IntakeSubmitError";
    this.kind = kind;
  }
}

/** Anything that is not an explicit prepare failure counts as a send failure (the safer thing to retry). */
export const isPrepareFailure = (error: unknown): boolean =>
  error instanceof IntakeSubmitError && error.kind === "prepare_failed";
