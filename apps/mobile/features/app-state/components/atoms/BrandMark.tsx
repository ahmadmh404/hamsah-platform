import { StyleSheet, View } from "react-native";
import { Logo, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { appStatusCopy } from "../../data/copy";

/**
 * Brand crest (shared Logo) and the «همسة» wordmark, as drawn on the app
 * loading and global error screens.
 */
export function BrandMark({
  size = 112,
  withTagline = false,
}: {
  readonly size?: number;
  readonly withTagline?: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.root}>
      <Logo
        size={size}
        bordered={false}
        accessibilityLabel={appStatusCopy.logoAlt}
        testID="brand-mark-logo"
      />
      <View style={styles.words}>
        <Text variant="display" accessibilityRole="header">
          {appStatusCopy.brand}
        </Text>
        {withTagline ? (
          <Text variant="caption" color={colors.mutedForeground}>
            {appStatusCopy.tagline}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", gap: spacing.md },
  words: { alignItems: "center", gap: spacing.xxs },
});
