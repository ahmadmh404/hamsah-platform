import type {
  AgeBand,
  BehaviorType,
  ChildSummary,
  TriggerContext,
} from "./domain";

export type IntakeStep = 1 | 2 | 3 | 4 | 5;
export const INTAKE_TOTAL_STEPS = 5 as const;

export type ParentReaction =
  | "hit"
  | "threatened"
  | "yelled"
  | "blamed"
  | "ignored"
  | "gave_in"
  | "nothing_yet";

export type SafetySignal =
  | "someone_was_hurt"
  | "child_hurt_self"
  | "happens_very_often"
  | "worried_about_safety"
  | "developmental_regression"
  | "none";

/** What the parent has chosen so far. Fields stay null or empty until their step is answered. */
export interface IntakeDraft {
  readonly childId: string;
  readonly ageAtSituation: AgeBand;
  readonly triggerContext: TriggerContext | null;
  readonly behaviorType: BehaviorType | null;
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
  readonly optionalNote: string;
}

/** A draft that passed every step. The note is trimmed and null when empty. Enums only, nothing else. */
export interface IntakeSubmission {
  readonly childId: string;
  readonly ageAtSituation: AgeBand;
  readonly triggerContext: TriggerContext;
  readonly behaviorType: BehaviorType;
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
  readonly optionalNote: string | null;
}

export type IntakeSubmitResult =
  | { readonly outcome: "resolved"; readonly conversationId: string }
  | { readonly outcome: "no_template"; readonly conversationId: string }
  | { readonly outcome: "redirected"; readonly conversationId: string };

/** `send_failed`: nothing reached the server. `prepare_failed`: it arrived but could not be prepared. */
export type IntakeFailureKind = "send_failed" | "prepare_failed";

export type IntakeDraftSaver = (draft: IntakeDraft) => Promise<void>;
export type IntakeSubmitter = (
  submission: IntakeSubmission,
) => Promise<IntakeSubmitResult>;

/** Where the wizard is, beside the answers. */
export type IntakeFlow =
  | { readonly kind: "editing" }
  | { readonly kind: "saving"; readonly target: IntakeStep }
  | { readonly kind: "save_error"; readonly target: IntakeStep }
  | { readonly kind: "submitting" }
  | { readonly kind: "submit_error" }
  | { readonly kind: "prepare_error" };

export type IntakeScenarioKey =
  | "default"
  | "step_loading"
  | "save_error"
  | "preparing"
  | "submit_error"
  | "prepare_error"
  | "redirected"
  | "no_template"
  | "resume_draft";

export interface IntakeScenario {
  readonly child: ChildSummary;
  readonly saveDraft: IntakeDraftSaver;
  readonly submit: IntakeSubmitter;
  readonly initialDraft?: Partial<IntakeDraft>;
}
