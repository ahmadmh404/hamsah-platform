import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { appStatusCopy } from "../../data/copy";
import { BrandMark } from "../atoms/BrandMark";
import { AppFrame } from "./AppFrame";

/**
 * App route-level loading screen (app_2): brand crest, wordmark, tagline,
 * a calm status pill with a spinner, and the safety footer.
 */
export function AppLoadingScreen() {
  const { colors } = useHamsahTheme();
  return (
    <AppFrame testID="app-loading-screen" bottom={appStatusCopy.loadingFooter}>
      <View style={styles.center}>
        <BrandMark withTagline />
        <View
          role="status"
          accessible
          accessibilityLabel={appStatusCopy.loadingA11y}
          accessibilityState={{ busy: true }}
          testID="app-loading-status"
          style={[
            styles.pill,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator color={colors.primary} size="small" />
          <Text variant="caption" color={colors.mutedForeground}>
            {appStatusCopy.loadingStatus}
          </Text>
        </View>
      </View>
    </AppFrame>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", gap: spacing.lg },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
});
