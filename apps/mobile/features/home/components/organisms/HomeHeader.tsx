import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";

export function HomeHeader() {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.header}>
      <View
        style={[
          styles.illustration,
          { backgroundColor: colors.secondary, borderColor: colors.border },
        ]}
        accessibilityLabel={homeCopy.illustrationAlt}
        accessibilityRole="image"
      />
      <View style={styles.titles}>
        <Text variant="display" accessibilityRole="header">
          {homeCopy.greeting}
        </Text>
        <Text variant="caption" color={colors.mutedForeground}>
          {homeCopy.helpingText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  titles: { flex: 1 },
  illustration: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderRadius: radii.card,
  },
});
