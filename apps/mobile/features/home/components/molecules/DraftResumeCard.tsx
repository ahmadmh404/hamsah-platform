import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";

/**
 * The unfinished intake surface: shown only when the selected child has a
 * saved draft on the server. Its CTA resumes the wizard at the first
 * incomplete step.
 */
export function DraftResumeCard({
  onResume,
}: {
  readonly onResume?: () => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card testID="draft-resume-card">
      <View style={styles.texts}>
        <Text variant="heading" accessibilityRole="header">
          {homeCopy.draftSection}
        </Text>
        <Text variant="body" color={colors.mutedForeground}>
          {homeCopy.draftBody}
        </Text>
      </View>
      {onResume ? (
        <Button
          label={homeCopy.resumeDraft}
          onPress={onResume}
          testID="resume-draft-button"
          style={styles.action}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  texts: { gap: spacing.xxs },
  action: { marginTop: spacing.sm },
});
