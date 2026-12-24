import { useState, type PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
} from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { Text } from "./Text";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "destructive";

export type ButtonProps = PropsWithChildren<
  Omit<PressableProps, "children"> & {
    label: string;
    variant?: ButtonVariant;
    loading?: boolean;
    loadingLabel?: string;
  }
>;

export function Button({
  label,
  variant = "primary",
  loading = false,
  loadingLabel = "جارٍ التحميل",
  disabled,
  style,
  ...props
}: ButtonProps) {
  const { colors } = useHamsahTheme();
  const [focused, setFocused] = useState(false);
  const palette = {
    primary: {
      backgroundColor: colors.primary,
      foregroundColor: colors.primaryForeground,
    },
    secondary: {
      backgroundColor: colors.secondary,
      foregroundColor: colors.secondaryForeground,
    },
    quiet: {
      backgroundColor: "transparent",
      foregroundColor: colors.foreground,
    },
    destructive: {
      backgroundColor: colors.card,
      foregroundColor: colors.destructive,
    },
  }[variant];
  const unavailable = disabled || loading;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={loading ? loadingLabel : label}
      accessibilityState={{ disabled: Boolean(unavailable), busy: loading }}
      disabled={unavailable}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={(state) => [
        styles.button,
        { backgroundColor: palette.backgroundColor, borderColor: colors.input },
        focused && { borderColor: colors.ring, borderWidth: 2 },
        state.pressed && !unavailable && styles.pressed,
        unavailable && styles.disabled,
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={palette.foregroundColor} size="small" />
        ) : null}
        <Text
          variant="button"
          color={palette.foregroundColor}
          accessibilityElementsHidden={loading}
          importantForAccessibility={loading ? "no-hide-descendants" : "auto"}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: shape.touchTarget,
    minWidth: shape.touchTarget,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  pressed: { opacity: 0.84, borderWidth: 2 },
  disabled: { opacity: 0.56 },
});
