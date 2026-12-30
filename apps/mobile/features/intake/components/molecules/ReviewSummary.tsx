import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import type { SummaryLine } from "../../lib/view-model";

/** Label and value rows for the review step's chosen answers. */
export function ReviewSummary({
  lines,
}: {
  readonly lines: readonly SummaryLine[];
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.box,
        { borderColor: colors.border, backgroundColor: colors.background },
      ]}
      testID="review-summary"
    >
      {lines.map((line, index) => (
        <View
          key={line.label}
          style={[
            styles.row,
            index > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
          ]}
          accessible
          accessibilityLabel={`${line.label}: ${line.value}`}
        >
          <Text variant="caption" color={colors.mutedForeground}>
            {line.label}
          </Text>
          <View style={styles.value}>
            <Text>{line.value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
  },
  row: {
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  value: { flex: 1, alignItems: "flex-end" },
});
