import type {
  BehaviorType,
  ChildSummary,
  IntakeDraftPayload,
  ParentReaction,
  SafetySignal,
  SubmitIntakeRequest,
  TriggerContext,
} from "@hamsa/contracts";
import { behaviorsByContext } from "@hamsa/contracts";
import { intakeCopy } from "../data/copy";

export type IntakeStep = 1 | 2 | 3 | 4 | 5;
export const INTAKE_TOTAL_STEPS = 5 as const;
export const NOTE_MAX_LENGTH = 140;

/** What the parent has chosen so far on the device. Null or empty until answered. */
export interface IntakeDraft {
  readonly ageAtSituation: 3 | 4 | 5;
  readonly triggerContext: TriggerContext | null;
  readonly behaviorType: BehaviorType | null;
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
  readonly optionalNote: string;
}

export const createEmptyDraft = (child: ChildSummary): IntakeDraft => ({
  ageAtSituation: child.ageYears,
  triggerContext: null,
  behaviorType: null,
  parentReactions: [],
  safetySignals: [],
  optionalNote: "",
});

/** Applies a saved server draft over the empty draft, with the draft age overriding. */
export const resumeDraft = (
  child: ChildSummary,
  saved: IntakeDraftPayload,
): IntakeDraft =>
  sanitizeDraft({
    ...createEmptyDraft(child),
    ageAtSituation: saved.ageAtSituation ?? child.ageYears,
    triggerContext: saved.triggerContext ?? null,
    behaviorType: saved.behaviorType ?? null,
    parentReactions: saved.parentReactions ?? [],
    safetySignals: saved.safetySignals ?? [],
  });

/** The draft payload sent to the server: enums only, never the note. */
export const toDraftPayload = (draft: IntakeDraft): IntakeDraftPayload => {
  const payload: {
    ageAtSituation: 3 | 4 | 5;
    triggerContext?: TriggerContext;
    behaviorType?: BehaviorType;
    parentReactions?: ParentReaction[];
    safetySignals?: SafetySignal[];
  } = { ageAtSituation: draft.ageAtSituation };
  if (draft.triggerContext) payload.triggerContext = draft.triggerContext;
  if (draft.triggerContext && draft.behaviorType)
    payload.behaviorType = draft.behaviorType;
  if (draft.parentReactions.length > 0)
    payload.parentReactions = [...draft.parentReactions];
  if (draft.safetySignals.length > 0)
    payload.safetySignals = [...draft.safetySignals];
  return payload;
};

/** Toggles one option in a multi-select where `exclusive` clears everything else, and any other option clears it. */
export const toggleExclusive = <T extends string>(
  current: readonly T[],
  value: T,
  exclusive: T,
): readonly T[] => {
  if (value === exclusive)
    return current.includes(exclusive) ? [] : [exclusive];
  const withoutExclusive = current.filter((v) => v !== exclusive);
  return withoutExclusive.includes(value)
    ? withoutExclusive.filter((v) => v !== value)
    : [...withoutExclusive, value];
};

export const toggleReaction = (
  current: readonly ParentReaction[],
  value: ParentReaction,
): readonly ParentReaction[] => toggleExclusive(current, value, "nothing_yet");

export const toggleSafetySignal = (
  current: readonly SafetySignal[],
  value: SafetySignal,
): readonly SafetySignal[] => toggleExclusive(current, value, "none");

/** Changing the context drops a behavior that does not belong to it. */
export const withContext = (
  draft: IntakeDraft,
  context: TriggerContext,
): IntakeDraft => {
  const stillValid =
    draft.behaviorType !== null &&
    behaviorsByContext[context].includes(draft.behaviorType);
  return {
    ...draft,
    triggerContext: context,
    behaviorType: stillValid ? draft.behaviorType : null,
  };
};

/** Null when the step is valid, otherwise the calm one-line message for it. */
export const validateStep = (
  step: IntakeStep,
  draft: IntakeDraft,
): string | null => {
  switch (step) {
    case 1:
      return draft.triggerContext === null
        ? intakeCopy.validation.context
        : null;
    case 2: {
      const ok =
        draft.triggerContext !== null &&
        draft.behaviorType !== null &&
        behaviorsByContext[draft.triggerContext].includes(draft.behaviorType);
      return ok ? null : intakeCopy.validation.behavior;
    }
    case 3:
      return draft.parentReactions.length === 0
        ? intakeCopy.validation.reactions
        : null;
    case 4:
      return draft.safetySignals.length === 0
        ? intakeCopy.validation.safety
        : null;
    default:
      return null;
  }
};

export const firstIncompleteStep = (draft: IntakeDraft): IntakeStep => {
  for (const step of [1, 2, 3, 4] as const) {
    if (validateStep(step, draft) !== null) return step;
  }
  return 5;
};

/** Drops inconsistent values (a behavior from another context, exclusives mixed with others). */
export const sanitizeDraft = (draft: IntakeDraft): IntakeDraft => {
  const base =
    draft.triggerContext !== null
      ? withContext(draft, draft.triggerContext)
      : draft;
  const reactions: readonly ParentReaction[] =
    base.parentReactions.includes("nothing_yet") &&
    base.parentReactions.length > 1
      ? ["nothing_yet"]
      : base.parentReactions;
  const signals: readonly SafetySignal[] =
    base.safetySignals.includes("none") && base.safetySignals.length > 1
      ? ["none"]
      : base.safetySignals;
  return {
    ...base,
    parentReactions: [...reactions],
    safetySignals: [...signals],
    optionalNote: base.optionalNote.slice(0, NOTE_MAX_LENGTH),
  };
};

/** The submit request, null while any step is invalid. The note is trimmed and null when empty. */
export const toSubmission = (
  draft: IntakeDraft,
): SubmitIntakeRequest | null => {
  if (
    firstIncompleteStep(draft) !== 5 ||
    draft.triggerContext === null ||
    draft.behaviorType === null
  )
    return null;
  const note = draft.optionalNote.trim().slice(0, NOTE_MAX_LENGTH);
  return {
    ageAtSituation: draft.ageAtSituation,
    triggerContext: draft.triggerContext,
    behaviorType: draft.behaviorType,
    parentReactions: [...draft.parentReactions],
    safetySignals: [...draft.safetySignals],
    optionalNote: note.length > 0 ? note : null,
  };
};

/** Stable comparable form of a draft, for the dirty flag against the last saved draft. */
export const draftFingerprint = (draft: IntakeDraft): string =>
  JSON.stringify({
    ageAtSituation: draft.ageAtSituation,
    triggerContext: draft.triggerContext,
    behaviorType: draft.behaviorType,
    parentReactions: [...draft.parentReactions].sort(),
    safetySignals: [...draft.safetySignals].sort(),
    optionalNote: draft.optionalNote,
  });

export const draftsEqual = (left: IntakeDraft, right: IntakeDraft): boolean =>
  draftFingerprint(left) === draftFingerprint(right);
