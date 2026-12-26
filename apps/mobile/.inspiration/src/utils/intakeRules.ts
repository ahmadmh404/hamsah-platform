import { behaviorsByContext, intakeStrings } from "../data/mockData";
import type { ChildSummary } from "../types/domain";
import type {
  IntakeDraft,
  IntakeStep,
  IntakeSubmission,
  ParentReaction,
  SafetySignal,
} from "../types/intake";

export const NOTE_MAX_LENGTH = 140;

export const createEmptyDraft = (child: ChildSummary): IntakeDraft => ({
  childId: child.childId,
  ageAtSituation: child.ageBand,
  triggerContext: null,
  behaviorType: null,
  parentReactions: [],
  safetySignals: [],
  optionalNote: "",
});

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
  context: IntakeDraft["triggerContext"],
): IntakeDraft => {
  const stillValid =
    context !== null &&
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
        ? intakeStrings.validation.context
        : null;
    case 2: {
      const ok =
        draft.triggerContext !== null &&
        draft.behaviorType !== null &&
        behaviorsByContext[draft.triggerContext].includes(draft.behaviorType);
      return ok ? null : intakeStrings.validation.behavior;
    }
    case 3:
      return draft.parentReactions.length === 0
        ? intakeStrings.validation.reactions
        : null;
    case 4:
      return draft.safetySignals.length === 0
        ? intakeStrings.validation.safety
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

/** Drops inconsistent resumed data (a behavior from another context, exclusives mixed with others). */
export const sanitizeDraft = (draft: IntakeDraft): IntakeDraft => {
  const base = withContext(draft, draft.triggerContext);
  const reactions =
    base.parentReactions.includes("nothing_yet") &&
    base.parentReactions.length > 1
      ? (["nothing_yet"] as const)
      : base.parentReactions;
  const signals =
    base.safetySignals.includes("none") && base.safetySignals.length > 1
      ? (["none"] as const)
      : base.safetySignals;
  return {
    ...base,
    parentReactions: reactions,
    safetySignals: signals,
    optionalNote: base.optionalNote.slice(0, NOTE_MAX_LENGTH),
  };
};

/** Null while any step is invalid. */
export const toSubmission = (draft: IntakeDraft): IntakeSubmission | null => {
  if (
    firstIncompleteStep(draft) !== 5 ||
    draft.triggerContext === null ||
    draft.behaviorType === null
  )
    return null;
  const note = draft.optionalNote.trim().slice(0, NOTE_MAX_LENGTH);
  return {
    childId: draft.childId,
    ageAtSituation: draft.ageAtSituation,
    triggerContext: draft.triggerContext,
    behaviorType: draft.behaviorType,
    parentReactions: draft.parentReactions,
    safetySignals: draft.safetySignals,
    optionalNote: note.length > 0 ? note : null,
  };
};
