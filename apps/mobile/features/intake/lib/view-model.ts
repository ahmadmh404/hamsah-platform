import type {
  BehaviorType,
  ParentReaction,
  SafetySignal,
  TriggerContext,
} from "@hamsa/contracts";
import {
  behaviorLabels,
  intakeCopy,
  parentReactionLabels,
  parentReactionOrder,
  safetySignalLabels,
  safetySignalOrder,
  triggerContextLabels,
  triggerContextOrder,
} from "../data/copy";
import type { IntakeDraft } from "./intake-rules";

export interface SummaryLine {
  readonly label: string;
  readonly value: string;
}

export interface ChoiceOption<T extends string> {
  readonly id: T;
  readonly label: string;
  /** An exclusive answer («لا شيء من هذا», «لم أفعل شيئًا بعد») sits below a divider. */
  readonly exclusive?: boolean;
}

const joinLabels = <T extends string>(
  order: readonly T[],
  chosen: readonly T[],
  labels: Readonly<Record<T, string>>,
): string =>
  order
    .filter((id) => chosen.includes(id))
    .map((id) => labels[id])
    .join(intakeCopy.listSeparator);

/** Options for step 2, filtered to the chosen context. */
export const behaviorOptionsFor = (
  context: TriggerContext | null,
  behaviors: readonly BehaviorType[],
): readonly ChoiceOption<BehaviorType>[] =>
  context ? behaviors.map((id) => ({ id, label: behaviorLabels[id] })) : [];

export const contextOptions = (): readonly ChoiceOption<TriggerContext>[] =>
  triggerContextOrder.map((id) => ({
    id,
    label: triggerContextLabels[id],
  }));

export const reactionOptions = (): readonly ChoiceOption<ParentReaction>[] =>
  parentReactionOrder.map((id) => ({
    id,
    label: parentReactionLabels[id],
    exclusive: id === "nothing_yet",
  }));

export const safetyOptions = (): readonly ChoiceOption<SafetySignal>[] =>
  safetySignalOrder.map((id) => ({
    id,
    label: safetySignalLabels[id],
    exclusive: id === "none",
  }));

/** The review step's summary lines, built from the chosen answers and local label maps. */
export const buildReviewLines = (
  childName: string,
  draft: IntakeDraft,
): readonly SummaryLine[] => [
  {
    label: intakeCopy.summaryChild,
    value: intakeCopy.childAndAge(childName, draft.ageAtSituation),
  },
  {
    label: intakeCopy.summaryContext,
    value: draft.triggerContext
      ? triggerContextLabels[draft.triggerContext]
      : "",
  },
  {
    label: intakeCopy.summaryBehavior,
    value: draft.behaviorType ? behaviorLabels[draft.behaviorType] : "",
  },
  {
    label: intakeCopy.summaryReactions,
    value: joinLabels(
      parentReactionOrder,
      draft.parentReactions,
      parentReactionLabels,
    ),
  },
  {
    label: intakeCopy.summarySafety,
    value: joinLabels(
      safetySignalOrder,
      draft.safetySignals,
      safetySignalLabels,
    ),
  },
];
