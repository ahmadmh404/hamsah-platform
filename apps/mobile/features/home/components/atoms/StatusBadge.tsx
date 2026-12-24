import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";

export function StatusBadge({
  label,
  testID,
}: {
  readonly label: string;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      testID={testID}
      style={[styles.badge, { backgroundColor: colors.accent }]}
    >
      <Text variant="caption" color={colors.accentForeground}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
});
