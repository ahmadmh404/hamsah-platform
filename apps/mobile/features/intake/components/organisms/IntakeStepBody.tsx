import type {
  BehaviorType,
  ParentReaction,
  SafetySignal,
  TriggerContext,
} from "@hamsa/contracts";
import { behaviorsByContext } from "@hamsa/contracts";
import type { IntakeDraft, IntakeStep } from "../../lib/intake-rules";
import {
  behaviorOptionsFor,
  contextOptions,
  reactionOptions,
  safetyOptions,
} from "../../lib/view-model";
import type { IntakeFlow } from "../../types";
import { intakeCopy, triggerContextLabels } from "../../data/copy";
import { AgeConfirm } from "../molecules/AgeConfirm";
import { ChoiceStep } from "./ChoiceStep";
import { IntakeSkeleton, StateMessageCard } from "./IntakeSkeletons";
import { ReviewStep } from "./ReviewStep";

export interface IntakeStepActions {
  readonly onSelectContext: (id: TriggerContext) => void;
  readonly onSelectBehavior: (id: BehaviorType) => void;
  readonly onToggleReaction: (id: ParentReaction) => void;
  readonly onToggleSafety: (id: SafetySignal) => void;
  readonly onChangeAge: (age: 3 | 4 | 5) => void;
  readonly onToggleNote: () => void;
  readonly onChangeNote: (note: string) => void;
}

/** The card for the current step, or its loading and failure replacement. */
export function IntakeStepBody({
  childName,
  draft,
  displayStep,
  flow,
  validationError,
  noteOpen,
  actions,
  onRetry,
}: {
  readonly childName: string;
  readonly draft: IntakeDraft;
  readonly displayStep: IntakeStep;
  readonly flow: IntakeFlow;
  readonly validationError: string | null;
  readonly noteOpen: boolean;
  readonly actions: IntakeStepActions;
  readonly onRetry: () => void;
}) {
  if (flow.kind === "saving")
    return <IntakeSkeleton kind={displayStep === 5 ? "review" : "step"} />;

  if (flow.kind === "save_error" || flow.kind === "submit_error") {
    return (
      <StateMessageCard
        testID="intake-error"
        isAlert
        title={
          flow.kind === "save_error"
            ? intakeCopy.saveErrorTitle
            : intakeCopy.submitErrorTitle
        }
        body={intakeCopy.savedLocally}
        actionLabel={intakeCopy.retry}
        onAction={onRetry}
      />
    );
  }

  if (flow.kind === "submitting") return <IntakeSkeleton kind="review" />;

  switch (displayStep) {
    case 1:
      return (
        <ChoiceStep
          testID="step-1"
          question={intakeCopy.questionContext}
          kind="radio"
          options={contextOptions()}
          selected={draft.triggerContext ? [draft.triggerContext] : []}
          onSelect={actions.onSelectContext}
          headerExtra={
            <AgeConfirm
              age={draft.ageAtSituation}
              onChangeAge={actions.onChangeAge}
            />
          }
          validationError={validationError}
        />
      );
    case 2: {
      const context = draft.triggerContext;
      const options = behaviorOptionsFor(context, behaviorsFor(context));
      return (
        <ChoiceStep
          testID="step-2"
          eyebrow={
            context
              ? intakeCopy.contextLine(
                  triggerContextLabels[context],
                  draft.ageAtSituation,
                )
              : undefined
          }
          question={intakeCopy.questionBehavior}
          kind="radio"
          options={options}
          selected={draft.behaviorType ? [draft.behaviorType] : []}
          onSelect={actions.onSelectBehavior}
          validationError={validationError}
        />
      );
    }
    case 3:
      return (
        <ChoiceStep
          testID="step-3"
          question={intakeCopy.questionReactions}
          hint={intakeCopy.hintReactions}
          kind="checkbox"
          options={reactionOptions()}
          selected={draft.parentReactions}
          onSelect={actions.onToggleReaction}
          validationError={validationError}
        />
      );
    case 4:
      return (
        <ChoiceStep
          testID="step-4"
          question={intakeCopy.questionSafety}
          hint={intakeCopy.hintSafety}
          kind="checkbox"
          options={safetyOptions()}
          selected={draft.safetySignals}
          onSelect={actions.onToggleSafety}
          validationError={validationError}
        />
      );
    default:
      return (
        <ReviewStep
          childName={childName}
          draft={draft}
          noteOpen={noteOpen}
          onToggleNote={actions.onToggleNote}
          onChangeNote={actions.onChangeNote}
        />
      );
  }
}

function behaviorsFor(
  context: IntakeDraft["triggerContext"],
): readonly BehaviorType[] {
  if (!context) return [];
  return behaviorsByContext[context];
}
