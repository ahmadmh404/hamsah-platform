import { Pressable, StyleSheet } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";

export interface PillOptionProps {
  readonly label: string;
  readonly selected: boolean;
  readonly disabled?: boolean;
  readonly onPress: () => void;
  readonly testID?: string;
  readonly compact?: boolean;
}

export function PillOption({
  label,
  selected,
  disabled = false,
  onPress,
  testID,
  compact = false,
}: PillOptionProps) {
  const { colors } = useHamsahTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.pill,
        compact && styles.compact,
        {
          backgroundColor: selected ? colors.secondary : colors.card,
          borderColor: selected ? colors.primary : colors.input,
          borderWidth: selected ? 2 : 1,
          opacity: pressed || disabled ? 0.56 : 1,
        },
      ]}
    >
      <Text
        variant={compact ? "caption" : "button"}
        align={compact ? "center" : undefined}
        style={compact ? styles.compactText : undefined}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: shape.touchTarget,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  compact: {
    flexGrow: 1,
    flexBasis: "45%",
    paddingHorizontal: spacing.xs,
  },
  compactText: { textAlign: "center" },
});
