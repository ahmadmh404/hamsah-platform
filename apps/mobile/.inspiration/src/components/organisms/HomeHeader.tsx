import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { homeIllustration, homeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { IconButton } from "../atoms/IconButton";

export interface HomeHeaderProps {
  readonly onOpenHelp: () => void;
  readonly onOpenSettings: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  onOpenHelp,
  onOpenSettings,
}) => {
  const { palette } = useTheme();
  return (
    <View style={styles.header}>
      <View style={styles.greeting}>
        <Image
          source={homeIllustration}
          style={[styles.illustration, { borderColor: palette.border }]}
          accessibilityLabel={homeStrings.illustrationAlt}
        />
        <AppText variant="displayLg" accessibilityRole="header">
          {homeStrings.greeting}
        </AppText>
      </View>
      <View style={styles.actions}>
        <IconButton
          icon="help-outline"
          accessibilityLabel={homeStrings.help}
          onPress={onOpenHelp}
          testID="help-button"
        />
        <IconButton
          icon="settings"
          accessibilityLabel={homeStrings.settings}
          onPress={onOpenSettings}
          testID="settings-button"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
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
    borderRadius: radii.card,
    borderWidth: 1,
  },
  actions: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
});

export default HomeHeader;
