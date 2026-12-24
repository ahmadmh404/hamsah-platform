import { Pressable, StyleSheet } from "react-native";
import type { ChildSummary } from "@hamsa/contracts";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import {
  childChipA11y,
  childChipLabel,
  displayChildName,
} from "../../data/copy";

export function ChildChip({
  child,
  selected,
  onPress,
}: {
  readonly child: ChildSummary;
  readonly selected: boolean;
  readonly onPress: () => void;
}) {
  const { colors } = useHamsahTheme();
  const name = displayChildName(child.firstName);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={childChipA11y(name, child.ageYears)}
      accessibilityState={{ selected }}
      testID={`child-chip-${child.childId}`}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.secondary : colors.card,
          borderColor: selected ? colors.primary : colors.input,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text variant="button" numberOfLines={1}>
        {childChipLabel(name, child.ageYears)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: shape.touchTarget,
    maxWidth: 220,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    justifyContent: "center",
  },
});
