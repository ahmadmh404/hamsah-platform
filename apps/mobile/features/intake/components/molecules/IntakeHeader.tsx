import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";

/** Five dots. Filled dots start at the start edge (right in RTL). No percentage text. */
export function StepProgress({
  step,
  total,
}: {
  readonly step: number;
  readonly total: number;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={intakeCopy.stepLabel(step, total)}
      accessibilityValue={{ min: 1, max: total, now: step }}
      testID="step-progress"
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: index < step ? colors.primary : colors.secondary,
            },
          ]}
        />
      ))}
    </View>
  );
}

/** Title row with the back icon and the step progress under it. */
export function IntakeHeader({
  step,
  total,
  backIcon,
}: {
  readonly step: number;
  readonly total: number;
  readonly backIcon: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        {backIcon}
        <Text variant="title" accessibilityRole="header">
          {intakeCopy.title}
        </Text>
      </View>
      <StepProgress step={step} total={total} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  dot: { flex: 1, height: 10, borderRadius: radii.pill },
});
