import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";

export function SwitchRow({
  label,
  value,
  onValueChange,
  testID,
}: {
  readonly label: string;
  readonly value: boolean;
  readonly onValueChange: (value: boolean) => void;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <Text>{label}</Text>
      </View>
      {/* A small hand-rolled toggle: React Native's Switch stretches on web. */}
      <Pressable
        onPress={() => onValueChange(!value)}
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityState={{ checked: value }}
        testID={testID}
        style={[
          styles.track,
          {
            backgroundColor: value ? colors.primary : colors.muted,
            borderColor: value ? colors.primary : colors.input,
          },
        ]}
      >
        <View
          style={[
            styles.thumb,
            {
              backgroundColor: value ? colors.primaryForeground : colors.card,
              alignSelf: value ? "flex-start" : "flex-end",
            },
          ]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  label: { flex: 1 },
  track: {
    width: 52,
    height: 32,
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 3,
    justifyContent: "center",
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});
