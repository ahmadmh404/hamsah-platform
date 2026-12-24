import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AgeBand,
  BehaviorType,
  ChildSummary,
  TriggerContext,
} from "../types/domain";
import {
  INTAKE_TOTAL_STEPS,
  type IntakeDraft,
  type IntakeDraftSaver,
  type IntakeFlow,
  type IntakeStep,
  type IntakeSubmitResult,
  type IntakeSubmitter,
  type ParentReaction,
  type SafetySignal,
} from "../types/intake";
import { isPrepareFailure } from "../utils/intakeErrors";
import {
  createEmptyDraft,
  firstIncompleteStep,
  sanitizeDraft,
  toggleReaction,
  toggleSafetySignal,
  toSubmission,
  validateStep,
  withContext,
  NOTE_MAX_LENGTH,
} from "../utils/intakeRules";

export interface UseGuidedIntakeOptions {
  readonly child: ChildSummary;
  readonly saveDraft: IntakeDraftSaver;
  readonly submit: IntakeSubmitter;
  readonly initialDraft?: Partial<IntakeDraft>;
  readonly onSubmitted: (result: IntakeSubmitResult) => void;
  /** Called when «رجوع» is pressed on step 1. */
  readonly onExit: () => void;
}

export interface UseGuidedIntakeResult {
  readonly draft: IntakeDraft;
  /** The step the dots show. While saving, or after a failed save, this is the step being moved to. */
  readonly displayStep: IntakeStep;
  readonly flow: IntakeFlow;
  readonly validationError: string | null;
  readonly noteOpen: boolean;
  readonly selectContext: (context: TriggerContext) => void;
  readonly selectBehavior: (behavior: BehaviorType) => void;
  readonly toggleReaction: (reaction: ParentReaction) => void;
  readonly toggleSafety: (signal: SafetySignal) => void;
  readonly setAge: (age: AgeBand) => void;
  readonly setNote: (note: string) => void;
  readonly toggleNote: () => void;
  readonly next: () => void;
  readonly back: () => void;
  readonly retry: () => void;
  readonly backToReview: () => void;
}

/**
 * Wizard state: answers, the committed step, and the async flow (saving, submitting, failures).
 * Answers are kept through every failure. Stale async results are ignored.
 */
export const useGuidedIntake = ({
  child,
  saveDraft,
  submit,
  initialDraft,
  onSubmitted,
  onExit,
}: UseGuidedIntakeOptions): UseGuidedIntakeResult => {
  const [draft, setDraftState] = useState<IntakeDraft>(() =>
    sanitizeDraft({ ...createEmptyDraft(child), ...initialDraft }),
  );
  const [step, setStep] = useState<IntakeStep>(() =>
    firstIncompleteStep(
      sanitizeDraft({ ...createEmptyDraft(child), ...initialDraft }),
    ),
  );
  const [flow, setFlow] = useState<IntakeFlow>({ kind: "editing" });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);

  const draftRef = useRef(draft);
  const flowRef = useRef<IntakeFlow>(flow);
  const token = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const updateFlow = useCallback((value: IntakeFlow) => {
    flowRef.current = value;
    setFlow(value);
  }, []);

  const updateDraft = useCallback(
    (change: (current: IntakeDraft) => IntakeDraft) => {
      const nextDraft = change(draftRef.current);
      draftRef.current = nextDraft;
      setDraftState(nextDraft);
      setValidationError(null);
    },
    [],
  );

  const startSave = useCallback(
    (target: IntakeStep) => {
      const id = ++token.current;
      updateFlow({ kind: "saving", target });
      saveDraft(draftRef.current).then(
        () => {
          if (!mounted.current || id !== token.current) return;
          setStep(target);
          updateFlow({ kind: "editing" });
        },
        () => {
          if (!mounted.current || id !== token.current) return;
          updateFlow({ kind: "save_error", target });
        },
      );
    },
    [saveDraft, updateFlow],
  );

  const startSubmit = useCallback(() => {
    const submission = toSubmission(draftRef.current);
    if (submission === null) {
      setStep(firstIncompleteStep(draftRef.current));
      updateFlow({ kind: "editing" });
      return;
    }
    const id = ++token.current;
    updateFlow({ kind: "submitting" });
    submit(submission).then(
      (result) => {
        if (!mounted.current || id !== token.current) return;
        onSubmitted(result);
      },
      (error: unknown) => {
        if (!mounted.current || id !== token.current) return;
        updateFlow({
          kind: isPrepareFailure(error) ? "prepare_error" : "submit_error",
        });
      },
    );
  }, [submit, onSubmitted, updateFlow]);

  const next = useCallback(() => {
    if (flowRef.current.kind !== "editing") return;
    if (step === INTAKE_TOTAL_STEPS) {
      startSubmit();
      return;
    }
    const error = validateStep(step, draftRef.current);
    if (error !== null) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    startSave((step + 1) as IntakeStep);
  }, [step, startSave, startSubmit]);

  const back = useCallback(() => {
    const current = flowRef.current;
    if (current.kind === "submitting") return;
    token.current += 1;
    setValidationError(null);
    if (current.kind === "saving" || current.kind === "save_error") {
      updateFlow({ kind: "editing" });
      return;
    }
    updateFlow({ kind: "editing" });
    if (step === 1) onExit();
    else setStep((step - 1) as IntakeStep);
  }, [step, onExit, updateFlow]);

  const retry = useCallback(() => {
    const current = flowRef.current;
    if (current.kind === "save_error") startSave(current.target);
    else if (
      current.kind === "submit_error" ||
      current.kind === "prepare_error"
    )
      startSubmit();
  }, [startSave, startSubmit]);

  const backToReview = useCallback(() => {
    setStep(5);
    updateFlow({ kind: "editing" });
  }, [updateFlow]);

  const displayStep: IntakeStep =
    flow.kind === "saving" || flow.kind === "save_error" ? flow.target : step;

  return {
    draft,
    displayStep,
    flow,
    validationError,
    noteOpen,
    selectContext: (context) => updateDraft((d) => withContext(d, context)),
    selectBehavior: (behavior) =>
      updateDraft((d) => ({ ...d, behaviorType: behavior })),
    toggleReaction: (reaction) =>
      updateDraft((d) => ({
        ...d,
        parentReactions: toggleReaction(d.parentReactions, reaction),
      })),
    toggleSafety: (signal) =>
      updateDraft((d) => ({
        ...d,
        safetySignals: toggleSafetySignal(d.safetySignals, signal),
      })),
    setAge: (age) => updateDraft((d) => ({ ...d, ageAtSituation: age })),
    setNote: (note) =>
      updateDraft((d) => ({
        ...d,
        optionalNote: note.slice(0, NOTE_MAX_LENGTH),
      })),
    toggleNote: () => setNoteOpen((open) => !open),
    next,
    back,
    retry,
    backToReview,
  };
};
