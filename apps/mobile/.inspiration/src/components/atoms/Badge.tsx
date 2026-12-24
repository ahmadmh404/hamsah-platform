import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "./AppText";

export interface BadgeProps {
  readonly label: string;
  readonly testID?: string;
}

export const Badge: React.FC<BadgeProps> = ({ label, testID }) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View
      style={styles.base}
      testID={testID}
      accessible
      accessibilityLabel={label}
    >
      <AppText variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.full,
      backgroundColor: palette.muted,
      flexShrink: 0,
    },
  });

export default Badge;
