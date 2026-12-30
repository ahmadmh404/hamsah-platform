import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { IntakeIcon } from "../atoms/IntakeAtoms";

/** One calm sentence, one primary action. Used for error, missing and placeholder states. */
export function StateMessageCard({
  title,
  body,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  isAlert = false,
  testID,
}: {
  readonly title: string;
  readonly body: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
  readonly secondaryLabel?: string;
  readonly onSecondary?: () => void;
  readonly isAlert?: boolean;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card accessibilityRole={isAlert ? "alert" : undefined} testID={testID}>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: colors.muted }]}>
          <IntakeIcon
            name="info-outline"
            size={24}
            color={colors.mutedForeground}
          />
        </View>
        <View style={styles.texts}>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          <Text color={colors.mutedForeground}>{body}</Text>
        </View>
      </View>
      <Button
        label={actionLabel}
        variant="secondary"
        onPress={onAction}
        testID={testID ? `${testID}-action` : undefined}
      />
      {secondaryLabel && onSecondary ? (
        <Button
          label={secondaryLabel}
          variant="quiet"
          onPress={onSecondary}
          testID={testID ? `${testID}-secondary` : undefined}
        />
      ) : null}
    </Card>
  );
}

/** Calming loading message card, no actions. */
export function IntakeLoadingCard({
  title,
  body,
  testID,
}: {
  readonly title: string;
  readonly body: string;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card
      accessible
      accessibilityLabel={`${title}. ${body}`}
      accessibilityState={{ busy: true }}
      testID={testID}
    >
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      <Text color={colors.mutedForeground}>{body}</Text>
    </Card>
  );
}

/** Calming skeleton that mirrors the shape of the target step while saving. */
export function IntakeSkeleton({ kind }: { readonly kind: "step" | "review" }) {
  const { colors } = useHamsahTheme();
  return (
    <View
      accessible
      accessibilityLabel={
        kind === "review" ? intakeCopy.loadingSummary : intakeCopy.loadingStep
      }
      accessibilityState={{ busy: true }}
      testID={kind === "review" ? "review-skeleton" : "step-skeleton"}
    >
      <Card>
        <View style={styles.col}>
          {[192, 144].map((width, index) => (
            <View
              key={width}
              style={{
                width,
                height: index === 0 ? 28 : 16,
                borderRadius: radii.pill,
                backgroundColor: colors.muted,
              }}
            />
          ))}
        </View>
        <View style={styles.col}>
          {Array.from({ length: kind === "review" ? 5 : 4 }, (_, index) => (
            <View
              key={index}
              style={[styles.block, { backgroundColor: colors.muted }]}
            />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1, gap: spacing.xxs },
  col: { gap: spacing.sm, paddingVertical: spacing.xs },
  block: { width: "100%", height: 56, borderRadius: radii.control },
});
