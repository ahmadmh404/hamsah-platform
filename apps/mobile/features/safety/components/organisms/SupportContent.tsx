import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { safetyCopy } from "../../data/copy";
import type { SafetyViewModel } from "../../lib/view-model";
import type { SafetyResource } from "../../types";
import { SafetyBadge, SafetySkeletonBlock } from "../atoms/SafetyAtoms";
import { ResourceRow } from "../molecules/ResourceRow";

export interface SupportContentProps {
  readonly model: SafetyViewModel;
  readonly onEditAnswers: () => void;
  readonly onGoHome: () => void;
  readonly onOpenResource: (resource: SafetyResource) => void;
  readonly onRetry: () => void;
}

/** Renders the loaded safety screen: support layout, fallback, or loading. */
export function SupportContent({
  model,
  onEditAnswers,
  onGoHome,
  onOpenResource,
  onRetry,
}: SupportContentProps) {
  const { colors } = useHamsahTheme();

  if (model.viewState === "loading") {
    return (
      <View
        testID="support-skeleton"
        accessible
        accessibilityLabel={safetyCopy.loadingA11y}
        accessibilityState={{ busy: true }}
      >
        <Card>
          <View style={styles.texts}>
            <SafetySkeletonBlock width={220} height={32} pill />
            <SafetySkeletonBlock width="100%" height={18} pill />
            <SafetySkeletonBlock width="80%" height={18} pill />
          </View>
          <SafetySkeletonBlock width="100%" height={120} />
        </Card>
      </View>
    );
  }

  if (model.viewState === "error") {
    return (
      <Card testID="support-error">
        <View style={styles.texts}>
          <Text variant="heading" accessibilityRole="header">
            {safetyCopy.errorTitle}
          </Text>
          <Text color={colors.mutedForeground}>{safetyCopy.errorBody}</Text>
        </View>
        <Button
          label={safetyCopy.retry}
          variant="secondary"
          onPress={onRetry}
          testID="support-retry"
        />
        <Button
          label={safetyCopy.goHome}
          variant="quiet"
          onPress={onGoHome}
          testID="support-error-home"
        />
      </Card>
    );
  }

  const edit = model.canEditAnswers ? (
    <Button
      label={safetyCopy.editAnswers}
      variant="secondary"
      onPress={onEditAnswers}
      testID="edit-answers"
    />
  ) : null;

  const template = model.template;
  if (model.viewState === "passed") {
    // Passed screening: the situation is in scope. The guidance card and story
    // arrive with feature 9; this is the calm handoff, never the empty
    // no-guidance fallback.
    return (
      <View style={styles.stack}>
        <Card testID="support-passed">
          <View style={styles.centered}>
            <SafetyBadge name="info-outline" />
            <View style={styles.centeredTexts}>
              <Text variant="heading" align="center" accessibilityRole="header">
                {safetyCopy.passedTitle}
              </Text>
              <Text align="center">{safetyCopy.passedOpening}</Text>
              <Text align="center" color={colors.mutedForeground}>
                {safetyCopy.passedScope}
              </Text>
            </View>
          </View>
        </Card>
        <Button
          label={safetyCopy.goHome}
          variant="quiet"
          onPress={onGoHome}
          testID="go-home"
        />
      </View>
    );
  }

  if (model.viewState === "fallback" || !template) {
    return (
      <View style={styles.stack}>
        <Card testID="support-fallback">
          <View style={styles.centered}>
            <SafetyBadge name="edit-note" />
            <View style={styles.centeredTexts}>
              <Text variant="heading" align="center" accessibilityRole="header">
                {template?.title ?? safetyCopy.fallbackTitle}
              </Text>
              <Text align="center">
                {template?.opening ?? safetyCopy.fallbackOpening}
              </Text>
              <Text align="center" color={colors.mutedForeground}>
                {template?.scope ?? safetyCopy.fallbackScope}
              </Text>
            </View>
            {edit}
          </View>
        </Card>
        <Button
          label={safetyCopy.goHome}
          variant="quiet"
          onPress={onGoHome}
          testID="go-home"
        />
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <Card testID="support-card">
        <View style={styles.texts}>
          <Text variant="heading" accessibilityRole="header">
            {template.title}
          </Text>
          <Text>{template.opening}</Text>
          <Text color={colors.mutedForeground}>{template.scope}</Text>
        </View>
        {model.resources.length > 0 ? (
          <View
            style={[styles.callout, { backgroundColor: colors.muted }]}
            accessibilityLabel={safetyCopy.resourcesLabel}
            testID="resource-list"
          >
            {model.resources.map((resource, index) => (
              <ResourceRow
                key={resource.id}
                resource={resource}
                onPress={onOpenResource}
                showDivider={index > 0}
              />
            ))}
          </View>
        ) : (
          // No verified resource rows yet (ISS-005): a neutral specialist line.
          <Text testID="support-neutral-line" color={colors.mutedForeground}>
            {safetyCopy.neutralLine}
          </Text>
        )}
      </Card>
      <View style={styles.actions}>
        {edit}
        <Button
          label={safetyCopy.goHome}
          variant="secondary"
          onPress={onGoHome}
          testID="go-home"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.lg },
  texts: { gap: spacing.sm },
  centered: {
    alignItems: "center",
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  centeredTexts: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: spacing.sm,
  },
  callout: {
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  actions: { gap: spacing.sm },
});
