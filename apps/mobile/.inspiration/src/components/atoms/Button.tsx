import React, { useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { layout, radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "./AppText";

export type ButtonVariant =
  "primary" | "secondary" | "tertiary" | "destructive";

export interface ButtonProps {
  readonly label: string;
  readonly onPress?: () => void;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly disabled?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = "primary",
  fullWidth = false,
  disabled = false,
  accessibilityLabel,
  testID,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const textTone =
    variant === "primary"
      ? "onPrimary"
      : variant === "secondary"
        ? "onSecondary"
        : variant === "destructive"
          ? "onDestructive"
          : "muted";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <AppText
        variant={variant === "tertiary" ? "caption" : "button"}
        tone={textTone}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      minHeight: layout.minTapTarget,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radii.control,
      alignItems: "center",
      justifyContent: "center",
    },
    primary: {
      backgroundColor: palette.primary,
      minHeight: layout.primaryButtonHeight,
    },
    secondary: { backgroundColor: palette.secondary },
    tertiary: { backgroundColor: "transparent", paddingHorizontal: spacing.md },
    destructive: { backgroundColor: palette.destructive },
    fullWidth: { alignSelf: "stretch" },
    disabled: { opacity: 0.45 },
    pressed: { opacity: 0.9 },
  });

export default Button;
