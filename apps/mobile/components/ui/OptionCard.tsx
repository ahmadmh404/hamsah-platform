import { useState, type PropsWithChildren } from "react";
import { Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { Text } from "./Text";

export type OptionCardProps = PropsWithChildren<
  Omit<PressableProps, "children"> & {
    label: string;
    selected: boolean;
    description?: string;
    controlType?: "radio" | "checkbox";
  }
>;

export function OptionCard({
  label,
  selected,
  description,
  controlType = "radio",
  disabled,
  style,
  ...props
}: OptionCardProps) {
  const { colors } = useHamsahTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      {...props}
      accessibilityRole={controlType}
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: selected, disabled: Boolean(disabled) }}
      disabled={disabled}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={(state) => [
        styles.card,
        {
          backgroundColor: selected ? colors.accent : colors.card,
          borderColor: focused || selected ? colors.ring : colors.input,
        },
        (focused || selected) && styles.selected,
        state.pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <View style={styles.copy}>
        <Text variant="body">{label}</Text>
        {description ? (
          <Text variant="caption" color={colors.mutedForeground}>
            {description}
          </Text>
        ) : null}
      </View>
      <View
        accessible={false}
        style={[
          styles.indicator,
          controlType === "checkbox" && styles.checkboxIndicator,
          { borderColor: selected ? colors.primary : colors.input },
        ]}
      >
        {selected ? (
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: shape.optionCardMinHeight,
    borderWidth: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  copy: { flex: 1, gap: spacing.xxs },
  selected: { borderWidth: 2 },
  pressed: { opacity: 0.86 },
  disabled: { opacity: 0.52 },
  indicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxIndicator: { borderRadius: radii.control },
  dot: { width: 12, height: 12, borderRadius: 6 },
});
