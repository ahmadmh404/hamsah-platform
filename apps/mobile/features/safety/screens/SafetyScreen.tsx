import { StyleSheet } from "react-native";
import { Button, Screen, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { SupportContent } from "../components/organisms/SupportContent";
import { safetyCopy } from "../data/copy";
import { useSafetyLoader } from "../hooks/use-safety-loader";
import type { SafetyLoader, SafetyResource } from "../types";

export interface SafetyScreenProps {
  readonly conversationId: string;
  readonly loader: SafetyLoader;
  readonly onEditAnswers: (childId: string) => void;
  readonly onGoHome: () => void;
  readonly onOpenResource: (resource: SafetyResource) => void;
}

/**
 * The safety screen: loading, not found, retryable error, then the support
 * or fallback layout for the conversation's reason category. It never shows a
 * child name, guidance, story or matched term.
 */
export function SafetyScreen({
  conversationId,
  loader,
  onEditAnswers,
  onGoHome,
  onOpenResource,
}: SafetyScreenProps) {
  const { colors } = useHamsahTheme();
  const { model, retry } = useSafetyLoader({ conversationId, loader });

  if (model.viewState === "not_found") {
    return (
      <Screen testID="safety-not-found" contentContainerStyle={styles.center}>
        <Text variant="heading" accessibilityRole="header">
          {safetyCopy.notFoundTitle}
        </Text>
        <Text color={colors.mutedForeground}>{safetyCopy.notFoundBody}</Text>
        <Button
          label={safetyCopy.goHome}
          variant="secondary"
          onPress={onGoHome}
          testID="safety-not-found-home"
        />
      </Screen>
    );
  }

  return (
    <Screen
      testID="safety-screen"
      contentContainerStyle={
        model.viewState === "fallback" ? styles.center : undefined
      }
    >
      <SupportContent
        model={model}
        onEditAnswers={() => {
          if (model.childId) onEditAnswers(model.childId);
        }}
        onGoHome={onGoHome}
        onOpenResource={onOpenResource}
        onRetry={retry}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", gap: 12 },
});
