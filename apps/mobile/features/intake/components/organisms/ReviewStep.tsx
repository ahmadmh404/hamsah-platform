import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { NOTE_MAX_LENGTH, type IntakeDraft } from "../../lib/intake-rules";
import { buildReviewLines } from "../../lib/view-model";
import { NoteField } from "../molecules/NoteField";
import { ReviewSummary } from "../molecules/ReviewSummary";

export function ReviewStep({
  childName,
  draft,
  noteOpen,
  onToggleNote,
  onChangeNote,
}: {
  readonly childName: string;
  readonly draft: IntakeDraft;
  readonly noteOpen: boolean;
  readonly onToggleNote: () => void;
  readonly onChangeNote: (note: string) => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      testID="review-step"
    >
      <View style={styles.header}>
        <Text variant="heading" accessibilityRole="header">
          {intakeCopy.reviewTitle}
        </Text>
        <Text variant="caption" color={colors.mutedForeground}>
          {intakeCopy.reviewHint}
        </Text>
      </View>
      <ReviewSummary lines={buildReviewLines(childName, draft)} />
      <NoteField
        open={noteOpen}
        onToggle={onToggleNote}
        value={draft.optionalNote}
        onChange={onChangeNote}
        maxLength={NOTE_MAX_LENGTH}
      />
      <Text variant="caption" color={colors.mutedForeground}>
        {intakeCopy.scopeNotice}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.md,
  },
  header: { gap: spacing.xs },
});
