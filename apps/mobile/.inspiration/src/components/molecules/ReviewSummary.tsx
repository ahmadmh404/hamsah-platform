import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";

export interface SummaryLine {
  readonly label: string;
  readonly value: string;
}

export interface ReviewSummaryProps {
  readonly lines: readonly SummaryLine[];
}

export const ReviewSummary: React.FC<ReviewSummaryProps> = ({ lines }) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.box} testID="review-summary">
      {lines.map((line, index) => (
        <View
          key={line.label}
          style={[styles.row, index > 0 && styles.divider]}
          accessible
          accessibilityLabel={`${line.label}: ${line.value}`}
        >
          <AppText variant="caption" tone="muted">
            {line.label}
          </AppText>
          <View style={styles.value}>
            <AppText>{line.value}</AppText>
          </View>
        </View>
      ))}
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    box: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radii.control,
      paddingHorizontal: spacing.md,
      backgroundColor: palette.background,
    },
    row: {
      paddingVertical: spacing.sm,
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    divider: { borderTopWidth: 1, borderTopColor: palette.border },
    value: { flex: 1, alignItems: "flex-end" },
  });

export default ReviewSummary;
