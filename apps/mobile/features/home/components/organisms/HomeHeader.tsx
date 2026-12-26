import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";
import { HomeIcon } from "../atoms/HomeIcon";

export function HomeHeader({
  onOpenSettings,
}: {
  readonly onOpenSettings?: () => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.header}>
      <View style={styles.greeting}>
        <View
          style={[
            styles.illustration,
            { backgroundColor: colors.secondary, borderColor: colors.border },
          ]}
          accessibilityLabel={homeCopy.illustrationAlt}
          accessibilityRole="image"
        />
        <Text variant="display" accessibilityRole="header">
          {homeCopy.greeting}
        </Text>
      </View>
      {onOpenSettings ? (
        <Pressable
          onPress={onOpenSettings}
          accessibilityRole="button"
          accessibilityLabel={homeCopy.settings}
          testID="settings-button"
          style={({ pressed }) => [
            styles.iconButton,
            pressed && { backgroundColor: colors.muted },
          ]}
        >
          <HomeIcon name="settings" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexShrink: 1,
  },
  illustration: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderRadius: radii.card,
  },
  iconButton: {
    width: shape.touchTarget,
    height: shape.touchTarget,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
