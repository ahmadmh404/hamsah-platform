import React, { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { layout, radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";

export interface IntakeBottomBarProps {
  readonly primaryLabel: string;
  readonly onPrimary: () => void;
  readonly onBack: () => void;
  readonly primaryDisabled?: boolean;
}

/** «رجوع» at the start edge, the primary action at the end edge. */
export const IntakeBottomBar: React.FC<IntakeBottomBarProps> = ({
  primaryLabel,
  onPrimary,
  onBack,
  primaryDisabled = false,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={intakeStrings.back}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        testID="intake-back-button"
      >
        <Icon name="arrow-back" size={20} directional />
        <AppText variant="button" tone="muted">
          {intakeStrings.back}
        </AppText>
      </Pressable>
      <View style={styles.primary}>
        <Button
          label={primaryLabel}
          fullWidth
          disabled={primaryDisabled}
          onPress={onPrimary}
          testID="intake-primary-button"
        />
      </View>
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    bar: {
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
      backgroundColor: palette.background,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    back: {
      minHeight: layout.primaryButtonHeight,
      paddingHorizontal: spacing.md,
      borderRadius: radii.control,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      flexShrink: 0,
    },
    pressed: { backgroundColor: palette.muted },
    primary: { flex: 1 },
  });

export default IntakeBottomBar;
