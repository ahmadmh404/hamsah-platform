import React from "react";
import {
  behaviorLabels,
  intakeStrings,
  parentReactionLabels,
  parentReactionOrder,
  safetySignalLabels,
  safetySignalOrder,
  triggerContextLabels,
} from "../../data/mockData";
import type { IntakeDraft } from "../../types/intake";
import { NOTE_MAX_LENGTH } from "../../utils/intakeRules";
import { AppText } from "../atoms/AppText";
import { Card } from "../atoms/Card";
import { NoteField } from "../molecules/NoteField";
import { ReviewSummary, type SummaryLine } from "../molecules/ReviewSummary";

export interface ReviewStepProps {
  readonly childName: string;
  readonly draft: IntakeDraft;
  readonly noteOpen: boolean;
  readonly onToggleNote: () => void;
  readonly onChangeNote: (note: string) => void;
}

const joinLabels = <T extends string>(
  order: readonly T[],
  chosen: readonly T[],
  labels: Readonly<Record<T, string>>,
): string =>
  order
    .filter((id) => chosen.includes(id))
    .map((id) => labels[id])
    .join(intakeStrings.listSeparator);

export const ReviewStep: React.FC<ReviewStepProps> = ({
  childName,
  draft,
  noteOpen,
  onToggleNote,
  onChangeNote,
}) => {
  const lines: SummaryLine[] = [
    {
      label: intakeStrings.summaryChild,
      value: intakeStrings.childAndAge(childName, draft.ageAtSituation),
    },
    {
      label: intakeStrings.summaryContext,
      value: draft.triggerContext
        ? triggerContextLabels[draft.triggerContext]
        : "",
    },
    {
      label: intakeStrings.summaryBehavior,
      value: draft.behaviorType ? behaviorLabels[draft.behaviorType] : "",
    },
    {
      label: intakeStrings.summaryReactions,
      value: joinLabels(
        parentReactionOrder,
        draft.parentReactions,
        parentReactionLabels,
      ),
    },
    {
      label: intakeStrings.summarySafety,
      value: joinLabels(
        safetySignalOrder,
        draft.safetySignals,
        safetySignalLabels,
      ),
    },
  ];
  return (
    <Card testID="review-step">
      <AppText variant="heading" accessibilityRole="header">
        {intakeStrings.reviewTitle}
      </AppText>
      <AppText variant="caption" tone="muted">
        {intakeStrings.reviewHint}
      </AppText>
      <ReviewSummary lines={lines} />
      <NoteField
        open={noteOpen}
        onToggle={onToggleNote}
        value={draft.optionalNote}
        onChange={onChangeNote}
        maxLength={NOTE_MAX_LENGTH}
      />
      <AppText variant="caption" tone="muted">
        {intakeStrings.scopeNotice}
      </AppText>
    </Card>
  );
};

export default ReviewStep;
