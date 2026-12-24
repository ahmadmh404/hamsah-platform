import React, { useMemo } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";

export interface CardProps extends Pick<
  ViewProps,
  "accessibilityRole" | "accessibilityLabel" | "testID"
> {
  /** `elevated` carries the soft shadow (primary card); `flat` is border-only. */
  readonly variant?: "elevated" | "flat";
  readonly children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = "elevated",
  children,
  ...rest
}) => {
  const { palette, cardShadow } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View
      {...rest}
      style={[
        styles.base,
        variant === "elevated" ? styles.elevated : styles.flat,
        variant === "elevated" && cardShadow,
      ]}
    >
      {children}
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radii.card,
      gap: spacing.md,
    },
    elevated: { padding: spacing.lg },
    flat: { padding: spacing.md },
  });

export default Card;
