import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";

export interface StepProgressProps {
  readonly step: number;
  readonly total: number;
  /** Overrides «الخطوة n من m», e.g. «اكتملت المتابعة». */
  readonly label?: string;
}

/** Five dots. Filled dots start at the start edge (right in RTL). No percentage text. */
export const StepProgress: React.FC<StepProgressProps> = ({
  step,
  total,
  label,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? intakeStrings.stepLabel(step, total)}
      accessibilityValue={{ min: 1, max: total, now: step }}
      testID="step-progress"
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[styles.dot, index < step ? styles.filled : styles.empty]}
        />
      ))}
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingHorizontal: spacing.xs,
    },
    dot: { flex: 1, height: 10, borderRadius: radii.full },
    filled: { backgroundColor: palette.primary },
    empty: { backgroundColor: palette.secondary },
  });

export default StepProgress;
