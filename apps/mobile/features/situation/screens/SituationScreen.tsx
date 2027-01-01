import { StyleSheet, View } from "react-native";
import { Button, Card, Screen, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { situationCopy } from "../data/copy";
import { useSituationLoader } from "../hooks/use-situation-loader";
import type { SituationLoader } from "../types";

export interface SituationScreenProps {
  readonly conversationId: string;
  readonly loader: SituationLoader;
  readonly onGoHome: () => void;
}

/**
 * Minimal read only situation view. It proves the completed rows on Home
 * navigate somewhere real; the guidance card and story arrive with feature 9.
 */
export function SituationScreen({
  conversationId,
  loader,
  onGoHome,
}: SituationScreenProps) {
  const { colors } = useHamsahTheme();
  const { phase, retry } = useSituationLoader({ conversationId, loader });

  if (phase.kind === "loading") {
    return (
      <Screen testID="situation-loading" contentContainerStyle={styles.center}>
        <Card>
          <View style={styles.stack}>
            <Text variant="heading" accessibilityRole="header">
              {situationCopy.loading}
            </Text>
            <Text variant="body" color={colors.mutedForeground}>
              {situationCopy.loadingBody}
            </Text>
          </View>
        </Card>
      </Screen>
    );
  }

  if (phase.kind === "not_found") {
    return (
      <Screen
        testID="situation-not-found"
        contentContainerStyle={styles.center}
      >
        <Card>
          <View style={styles.stack}>
            <Text variant="heading" accessibilityRole="header">
              {situationCopy.notFoundTitle}
            </Text>
            <Text variant="body" color={colors.mutedForeground}>
              {situationCopy.notFoundBody}
            </Text>
          </View>
        </Card>
        <Button
          label={situationCopy.goHome}
          variant="secondary"
          onPress={onGoHome}
          testID="situation-go-home"
        />
      </Screen>
    );
  }

  if (phase.kind === "load_error") {
    return (
      <Screen testID="situation-error" contentContainerStyle={styles.center}>
        <Card accessibilityLiveRegion="polite">
          <View style={styles.stack}>
            <Text variant="heading" accessibilityRole="header">
              {situationCopy.errorTitle}
            </Text>
            <Text variant="body" color={colors.mutedForeground}>
              {situationCopy.errorBody}
            </Text>
          </View>
        </Card>
        <Button
          label={situationCopy.retry}
          onPress={retry}
          testID="situation-retry"
        />
      </Screen>
    );
  }

  return (
    <Screen testID="situation-screen" contentContainerStyle={styles.center}>
      <Card>
        <View style={styles.stack}>
          <Text variant="heading" accessibilityRole="header">
            {situationCopy.title}
          </Text>
          <Text variant="body" color={colors.mutedForeground}>
            {situationCopy.guidancePending}
          </Text>
        </View>
      </Card>
      <Button
        label={situationCopy.goHome}
        variant="secondary"
        onPress={onGoHome}
        testID="situation-go-home"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", gap: spacing.md },
  stack: { gap: spacing.xxs },
});
