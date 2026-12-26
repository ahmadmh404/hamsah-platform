import { useState, type ReactNode } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
} from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { Text } from "./Text";

export type TextFieldProps = TextInputProps & {
  label: string;
  helperText?: string;
  errorText?: string;
  labelId?: string;
  /** Optional slot shown at the end of the label row, e.g. a character counter. */
  labelAccessory?: ReactNode;
};

export function TextField({
  label,
  helperText,
  errorText,
  labelId,
  labelAccessory,
  style,
  accessibilityLabel,
  ...props
}: TextFieldProps) {
  const { colors } = useHamsahTheme();
  const [focused, setFocused] = useState(false);
  const invalid = Boolean(errorText);
  const borderColor = invalid
    ? colors.destructive
    : focused
      ? colors.ring
      : colors.input;

  return (
    <View style={styles.group}>
      <View style={styles.labelRow}>
        <Text variant="body" nativeID={labelId}>
          {label}
        </Text>
        {labelAccessory ? (
          <View style={styles.labelAccessory}>{labelAccessory}</View>
        ) : null}
      </View>
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityLabelledBy={labelId}
        accessibilityHint={errorText}
        aria-invalid={invalid}
        aria-errormessage={errorText}
        placeholderTextColor={colors.mutedForeground}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            color: colors.foreground,
            borderColor,
            textAlign: "auto" as TextStyle["textAlign"],
            writingDirection: "rtl",
          },
          focused && styles.focused,
          style,
        ]}
      />
      {errorText ? (
        <Text
          variant="caption"
          color={colors.destructive}
          accessibilityRole="alert"
        >
          {errorText}
        </Text>
      ) : helperText ? (
        <Text variant="caption" color={colors.mutedForeground}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  labelAccessory: { flexShrink: 0 },
  input: {
    minHeight: shape.touchTarget,
    borderWidth: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    fontFamily: "IBMPlexSansArabic_400Regular",
    fontSize: 17,
    lineHeight: 32,
  },
  focused: { borderWidth: 2 },
});
