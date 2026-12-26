import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";

export interface OptionCellProps {
  readonly label: string;
  readonly sublabel?: string;
  readonly accessibilityLabel: string;
  readonly selected: boolean;
  readonly minHeight?: number;
  readonly disabled?: boolean;
  readonly onPress: () => void;
  readonly testID?: string;
}

/** A compact square option for the age and gender radios in the child editor. */
export function OptionCell({
  label,
  sublabel,
  accessibilityLabel,
  selected,
  minHeight = 68,
  disabled = false,
  onPress,
  testID,
}: OptionCellProps) {
  const { colors } = useHamsahTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected, disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.cell,
        {
          minHeight,
          backgroundColor: selected ? colors.accent : colors.card,
          borderColor: selected ? colors.ring : colors.input,
          borderWidth: selected ? 2 : 1,
          opacity: pressed || disabled ? 0.72 : 1,
        },
      ]}
    >
      <View style={styles.copy}>
        <Text variant="heading">{label}</Text>
        {sublabel ? (
          <Text variant="caption" color={colors.mutedForeground}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    justifyContent: "center",
  },
  copy: { alignItems: "center", gap: 2 },
});
