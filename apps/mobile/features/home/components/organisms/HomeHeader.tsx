import { Pressable, StyleSheet, View } from "react-native";
import { Logo, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";
import { HomeIcon } from "../atoms/HomeIcon";

export function HomeHeader({
  onOpenSettings,
  onOpenHelp,
}: {
  readonly onOpenSettings?: () => void;
  readonly onOpenHelp?: () => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.header}>
      <View style={styles.greeting}>
        <Logo
          size={shape.touchTarget}
          accessibilityLabel={homeCopy.logoAlt}
          testID="home-logo"
        />
        <Text variant="display" accessibilityRole="header">
          {homeCopy.greeting}
        </Text>
      </View>
      <View style={styles.actions}>
        {onOpenHelp ? (
          <Pressable
            onPress={onOpenHelp}
            accessibilityRole="button"
            accessibilityLabel={homeCopy.help}
            testID="help-button"
            style={({ pressed }) => [
              styles.iconButton,
              pressed && { backgroundColor: colors.muted },
            ]}
          >
            <HomeIcon name="help" />
          </Pressable>
        ) : null}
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
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingTop: spacing.lg,
  },
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 1,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    flexShrink: 0,
  },
  iconButton: {
    width: shape.touchTarget,
    height: shape.touchTarget,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
