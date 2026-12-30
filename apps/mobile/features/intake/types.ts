import type {
  BehaviorType,
  ChildSummary,
  IntakeDraftPayload,
  ParentReaction,
  SafetySignal,
  SubmitIntakeRequest,
  SubmitIntakeResponse,
  TriggerContext,
} from "@hamsa/contracts";

/** Intake-scoped services the hook calls; bound to the child and auth in the screen. */
export interface IntakeGateway {
  loadDraft(): Promise<IntakeDraftPayload | null>;
  saveDraft(payload: IntakeDraftPayload): Promise<void>;
  deleteDraft(): Promise<void>;
  submit(request: SubmitIntakeRequest): Promise<SubmitIntakeResponse>;
}

export type IntakeFlow =
  | { readonly kind: "editing" }
  | { readonly kind: "saving"; readonly target: IntakeStepNumber }
  | { readonly kind: "save_error"; readonly target: IntakeStepNumber }
  | { readonly kind: "submitting" }
  | { readonly kind: "submit_error" };

export type IntakeStepNumber = 1 | 2 | 3 | 4 | 5;

/** Where the wizard itself is before it is ready to edit. */
export type IntakePhase =
  | { readonly kind: "loading_draft" }
  | { readonly kind: "load_error" }
  | { readonly kind: "child_not_found" }
  | { readonly kind: "ready"; readonly child: ChildSummary };

export type LeaveDialogMode = "idle" | "saving" | "save_failed";

export type IntakePending =
  | { readonly kind: "next" }
  | { readonly kind: "submit" }
  | { readonly kind: "leave_save" };

export interface IntakeActions {
  readonly selectContext: (context: TriggerContext) => void;
  readonly selectBehavior: (behavior: BehaviorType) => void;
  readonly toggleReaction: (reaction: ParentReaction) => void;
  readonly toggleSafety: (signal: SafetySignal) => void;
  readonly setAge: (age: 3 | 4 | 5) => void;
  readonly setNote: (note: string) => void;
  readonly toggleNote: () => void;
}
