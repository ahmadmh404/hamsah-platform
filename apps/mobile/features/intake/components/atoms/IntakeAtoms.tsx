import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { shape, spacing } from "@/design/tokens";

export type IntakeIconName =
  | "chevron-left"
  | "arrow-back"
  | "expand-more"
  | "expand-less"
  | "info-outline"
  | "check-circle"
  | "check-box";

/** Material icon for the intake surfaces, with logical flip for directional glyphs. */
export function IntakeIcon({
  name,
  size = 20,
  color,
}: {
  readonly name: IntakeIconName;
  readonly size?: number;
  readonly color?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <MaterialIcons
      name={name === "arrow-back" ? "arrow-forward" : name}
      size={size}
      color={color ?? colors.primary}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

/** Small standalone icon button with an accessible label. */
export function IntakeIconButton({
  onPress,
  accessibilityLabel,
  testID,
  children,
}: {
  readonly onPress: () => void;
  readonly accessibilityLabel: string;
  readonly testID?: string;
  readonly children: ReactNode;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: colors.muted },
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Small rounded chip, used for the age badge and age options. */
export function IntakeChip({
  label,
  selected = false,
  onPress,
  testID,
}: {
  readonly label: string;
  readonly selected?: boolean;
  readonly onPress?: () => void;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "radio" : "text"}
      accessibilityLabel={label}
      accessibilityState={onPress ? { checked: selected } : undefined}
      testID={testID}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.secondary : colors.card,
          borderColor: selected ? colors.primary : colors.input,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text variant="caption" color={colors.foreground}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Static placeholder block used by the calming step skeleton. */
export function IntakeSkeletonBlock({
  width,
  height,
  pill = false,
}: {
  readonly width: number | `${number}%`;
  readonly height: number;
  readonly pill?: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width,
        height,
        borderRadius: pill ? 999 : 12,
        backgroundColor: colors.muted,
      }}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    width: shape.touchTarget,
    height: shape.touchTarget,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
