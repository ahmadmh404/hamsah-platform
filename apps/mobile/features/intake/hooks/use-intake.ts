import { useCallback, useEffect, useRef, useState } from "react";
import type {
  BehaviorType,
  ChildSummary,
  IntakeDraftPayload,
  ParentReaction,
  SafetySignal,
  TriggerContext,
} from "@hamsa/contracts";
import {
  createEmptyDraft,
  draftsEqual,
  firstIncompleteStep,
  NOTE_MAX_LENGTH,
  resumeDraft,
  toDraftPayload,
  toSubmission,
  toggleReaction as toggleReactionRule,
  toggleSafetySignal,
  validateStep,
  withContext,
  type IntakeDraft,
  type IntakeStep,
} from "../lib/intake-rules";
import type {
  IntakeFlow,
  IntakeGateway,
  IntakePending,
  LeaveDialogMode,
} from "../types";

export interface UseIntakeOptions {
  readonly child: ChildSummary;
  /** The saved draft from the loader, or null for a fresh start. */
  readonly initialSaved: IntakeDraftPayload | null;
  readonly gateway: IntakeGateway;
  readonly onExit: () => void;
  readonly onSubmitted: (result: { readonly conversationId: string }) => void;
}

export interface UseIntakeResult {
  readonly draft: IntakeDraft;
  readonly displayStep: IntakeStep;
  readonly flow: IntakeFlow;
  readonly validationError: string | null;
  readonly noteOpen: boolean;
  readonly leaveDialogOpen: boolean;
  readonly leaveMode: LeaveDialogMode;
  readonly selectContext: (context: TriggerContext) => void;
  readonly selectBehavior: (behavior: BehaviorType) => void;
  readonly toggleReaction: (reaction: ParentReaction) => void;
  readonly toggleSafety: (signal: SafetySignal) => void;
  readonly setAge: (age: 3 | 4 | 5) => void;
  readonly setNote: (note: string) => void;
  readonly toggleNote: () => void;
  readonly next: () => void;
  readonly back: () => void;
  readonly retry: () => void;
  readonly requestLeave: () => void;
  readonly leaveSave: () => void;
  readonly leaveDiscard: () => void;
  readonly leaveKeepEditing: () => void;
}

function resolveInitialDraft(
  child: ChildSummary,
  initialSaved: IntakeDraftPayload | null,
): IntakeDraft {
  return initialSaved
    ? resumeDraft(child, initialSaved)
    : createEmptyDraft(child);
}

/**
 * Wizard state: answers, the committed step, dirty flag against the last saved
 * draft, per-step save on Next, submit, and the leave dialog. Stale async
 * responses are ignored through a token, so double taps are safe.
 */
export function useIntake(options: UseIntakeOptions): UseIntakeResult {
  const { child, initialSaved, gateway, onExit, onSubmitted } = options;
  const [draft, setDraftState] = useState<IntakeDraft>(() =>
    resolveInitialDraft(child, initialSaved),
  );
  const [step, setStep] = useState<IntakeStep>(() =>
    firstIncompleteStep(resolveInitialDraft(child, initialSaved)),
  );
  const [flow, setFlow] = useState<IntakeFlow>({ kind: "editing" });
  const [lastSaved, setLastSaved] = useState<IntakeDraft | null>(() =>
    initialSaved ? resolveInitialDraft(child, initialSaved) : null,
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [leaveMode, setLeaveMode] = useState<LeaveDialogMode>("idle");

  const draftRef = useRef(draft);
  const flowRef = useRef(flow);
  const stepRef = useRef(step);
  const lastSavedRef = useRef(lastSaved);
  const emptyBaseline = useRef(createEmptyDraft(child));
  const token = useRef(0);
  const onExitRef = useRef(onExit);
  const onSubmittedRef = useRef(onSubmitted);

  useEffect(() => {
    onExitRef.current = onExit;
    onSubmittedRef.current = onSubmitted;
  }, [onExit, onSubmitted]);

  const setFlowValue = useCallback((value: IntakeFlow) => {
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
    (target: IntakeStep, pending: IntakePending, then?: () => void) => {
      const current = draftRef.current;
      const id = ++token.current;
      setFlowValue({ kind: "saving", target });
      gateway.saveDraft(toDraftPayload(current)).then(
        () => {
          if (id !== token.current) return;
          lastSavedRef.current = current;
          setLastSaved(current);
          stepRef.current = target;
          setStep(target);
          setFlowValue({ kind: "editing" });
          if (pending.kind === "leave_save") then?.();
        },
        () => {
          if (id !== token.current) return;
          if (pending.kind === "leave_save") {
            setLeaveMode("save_failed");
            return;
          }
          setFlowValue({ kind: "save_error", target });
        },
      );
    },
    [gateway, setFlowValue],
  );

  const startSubmit = useCallback(() => {
    const current = draftRef.current;
    const submission = toSubmission(current);
    if (!submission) {
      stepRef.current = firstIncompleteStep(current);
      setStep(stepRef.current);
      setFlowValue({ kind: "editing" });
      return;
    }
    const id = ++token.current;
    setFlowValue({ kind: "submitting" });
    gateway.submit(submission).then(
      (result) => {
        if (id !== token.current) return;
        onSubmittedRef.current({ conversationId: result.conversationId });
      },
      () => {
        if (id !== token.current) return;
        setFlowValue({ kind: "submit_error" });
      },
    );
  }, [gateway, setFlowValue]);

  const next = useCallback(() => {
    const current = draftRef.current;
    if (flowRef.current.kind !== "editing") return;
    const currentStep = stepRef.current;
    if (currentStep === 5) {
      startSubmit();
      return;
    }
    const error = validateStep(currentStep, current);
    if (error !== null) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    startSave((currentStep + 1) as IntakeStep, { kind: "next" });
  }, [startSave, startSubmit]);

  const isDirty = useCallback(() => {
    const baseline = lastSavedRef.current ?? emptyBaseline.current;
    return !draftsEqual(draftRef.current, baseline);
  }, []);

  const performLeave = useCallback(() => {
    token.current += 1;
    setLeaveDialogOpen(false);
    setLeaveMode("idle");
    onExitRef.current();
  }, []);

  const back = useCallback(() => {
    const current = flowRef.current;
    if (current.kind === "submitting") return;
    token.current += 1;
    setValidationError(null);
    if (current.kind === "saving" || current.kind === "save_error") {
      setFlowValue({ kind: "editing" });
      return;
    }
    if (isDirty()) {
      setLeaveDialogOpen(true);
      return;
    }
    if (stepRef.current === 1) {
      performLeave();
      return;
    }
    stepRef.current = (stepRef.current - 1) as IntakeStep;
    setStep(stepRef.current);
  }, [isDirty, performLeave, setFlowValue]);

  const retry = useCallback(() => {
    const current = flowRef.current;
    if (current.kind === "save_error") {
      startSave(current.target, { kind: "next" });
    } else if (current.kind === "submit_error") {
      startSubmit();
    }
  }, [startSave, startSubmit]);

  const requestLeave = useCallback(() => {
    const current = flowRef.current;
    if (current.kind === "submitting") return;
    if (
      isDirty() ||
      current.kind === "saving" ||
      current.kind === "save_error"
    ) {
      setLeaveDialogOpen(true);
      return;
    }
    performLeave();
  }, [isDirty, performLeave]);

  const leaveSave = useCallback(() => {
    setLeaveMode("saving");
    startSave(stepRef.current, { kind: "leave_save" }, performLeave);
  }, [performLeave, startSave]);

  const leaveDiscard = useCallback(() => {
    token.current += 1;
    gateway.deleteDraft().catch(() => undefined);
    performLeave();
  }, [gateway, performLeave]);

  const leaveKeepEditing = useCallback(() => {
    setLeaveDialogOpen(false);
    setLeaveMode("idle");
  }, []);

  const displayStep: IntakeStep =
    flow.kind === "saving" || flow.kind === "save_error" ? flow.target : step;

  return {
    draft,
    displayStep,
    flow,
    validationError,
    noteOpen,
    leaveDialogOpen,
    leaveMode,
    selectContext: (context) => updateDraft((d) => withContext(d, context)),
    selectBehavior: (behavior) =>
      updateDraft((d) => ({ ...d, behaviorType: behavior })),
    toggleReaction: (reaction) =>
      updateDraft((d) => ({
        ...d,
        parentReactions: toggleReactionRule(d.parentReactions, reaction),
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
    requestLeave,
    leaveSave,
    leaveDiscard,
    leaveKeepEditing,
  };
}
