import React from "react";
import {
  behaviorLabels,
  behaviorsByContext,
  intakeStrings,
  parentReactionLabels,
  parentReactionOrder,
  safetySignalLabels,
  safetySignalOrder,
  triggerContextLabels,
  triggerContextOrder,
} from "../../data/mockData";
import type { UseGuidedIntakeResult } from "../../hooks/useGuidedIntake";
import type { ChildSummary } from "../../types/domain";
import { AgeConfirm } from "../molecules/AgeConfirm";
import { StateMessageCard } from "../molecules/StateMessageCard";
import { ChoiceStep } from "./ChoiceStep";
import { IntakeSkeleton } from "./IntakeSkeletons";
import { ReviewStep } from "./ReviewStep";

export interface IntakeStepBodyProps {
  readonly child: ChildSummary;
  readonly intake: UseGuidedIntakeResult;
}

/** The card for the current step, or its loading and failure replacement. */
export const IntakeStepBody: React.FC<IntakeStepBodyProps> = ({
  child,
  intake,
}) => {
  const { draft, displayStep, flow, validationError } = intake;

  if (flow.kind === "saving")
    return <IntakeSkeleton kind={displayStep === 5 ? "review" : "step"} />;

  if (flow.kind === "save_error" || flow.kind === "submit_error") {
    return (
      <StateMessageCard
        testID="intake-error"
        icon="info-outline"
        isAlert
        title={
          flow.kind === "save_error"
            ? intakeStrings.saveErrorTitle
            : intakeStrings.submitErrorTitle
        }
        body={intakeStrings.savedLocally}
        actionLabel={intakeStrings.retry}
        actionVariant="secondary"
        onAction={intake.retry}
      />
    );
  }

  switch (displayStep) {
    case 1:
      return (
        <ChoiceStep
          testID="step-1"
          question={intakeStrings.questionContext}
          kind="radio"
          tall
          options={triggerContextOrder.map((id) => ({
            id,
            label: triggerContextLabels[id],
          }))}
          selected={draft.triggerContext ? [draft.triggerContext] : []}
          onSelect={intake.selectContext}
          headerExtra={
            <AgeConfirm
              age={draft.ageAtSituation}
              onChangeAge={intake.setAge}
            />
          }
          validationError={validationError}
        />
      );
    case 2: {
      const context = draft.triggerContext;
      return (
        <ChoiceStep
          testID="step-2"
          eyebrow={
            context
              ? intakeStrings.contextLine(
                  triggerContextLabels[context],
                  draft.ageAtSituation,
                )
              : undefined
          }
          question={intakeStrings.questionBehavior}
          kind="radio"
          tall
          options={(context ? behaviorsByContext[context] : []).map((id) => ({
            id,
            label: behaviorLabels[id],
          }))}
          selected={draft.behaviorType ? [draft.behaviorType] : []}
          onSelect={intake.selectBehavior}
          validationError={validationError}
        />
      );
    }
    case 3:
      return (
        <ChoiceStep
          testID="step-3"
          question={intakeStrings.questionReactions}
          hint={intakeStrings.hintReactions}
          kind="checkbox"
          options={parentReactionOrder.map((id) => ({
            id,
            label: parentReactionLabels[id],
            exclusive: id === "nothing_yet",
          }))}
          selected={draft.parentReactions}
          onSelect={intake.toggleReaction}
          validationError={validationError}
        />
      );
    case 4:
      return (
        <ChoiceStep
          testID="step-4"
          question={intakeStrings.questionSafety}
          hint={intakeStrings.hintSafety}
          kind="checkbox"
          options={safetySignalOrder.map((id) => ({
            id,
            label: safetySignalLabels[id],
            exclusive: id === "none",
          }))}
          selected={draft.safetySignals}
          onSelect={intake.toggleSafety}
          validationError={validationError}
        />
      );
    default:
      return (
        <ReviewStep
          childName={child.firstName}
          draft={draft}
          noteOpen={intake.noteOpen}
          onToggleNote={intake.toggleNote}
          onChangeNote={intake.setNote}
        />
      );
  }
};

export default IntakeStepBody;
