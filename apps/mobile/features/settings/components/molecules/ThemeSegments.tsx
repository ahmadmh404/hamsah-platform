import { Pressable, StyleSheet, View } from "react-native";
import type { ThemePreference } from "@hamsa/contracts";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { themeOptions } from "../../data/copy";

export function ThemeSegments({
  value,
  onChange,
}: {
  readonly value: ThemePreference;
  readonly onChange: (theme: ThemePreference) => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: colors.muted, borderColor: colors.border },
      ]}
      accessibilityRole="radiogroup"
    >
      {themeOptions.map((option) => {
        const selected = value === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            testID={`theme-${option.id}`}
            style={[
              styles.segment,
              selected && {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              variant="button"
              color={selected ? colors.primary : colors.mutedForeground}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    borderRadius: radii.control,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.control - 3,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
});
