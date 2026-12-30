import { StyleSheet, View } from "react-native";
import { Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";

/** Calm full-screen «preparing» card shown while submitting. A static bar, no shimmer. */
export function IntakeInterstitial({
  childName,
}: {
  readonly childName: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={styles.center}
      testID="intake-preparing"
      accessibilityLiveRegion="polite"
    >
      <Card>
        <View style={styles.content}>
          <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
            <Text variant="title" color={colors.primary} align="center">
              ●
            </Text>
          </View>
          <View style={styles.texts}>
            <Text variant="title" accessibilityRole="header">
              {intakeCopy.preparingTitle}
            </Text>
            <Text color={colors.mutedForeground}>
              {intakeCopy.preparingBody(childName)}
            </Text>
          </View>
          <View
            style={[styles.track, { backgroundColor: colors.secondary }]}
            accessibilityRole="progressbar"
            accessibilityLabel={intakeCopy.preparingA11y}
          >
            <View style={[styles.fill, { backgroundColor: colors.primary }]} />
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", paddingVertical: spacing.xl },
  content: { alignItems: "center", gap: spacing.lg },
  badge: {
    width: 80,
    height: 80,
    borderRadius: radii.card,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { alignItems: "center", gap: spacing.xs },
  track: {
    width: "100%",
    maxWidth: 240,
    height: 8,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  fill: { width: "66%", height: "100%", borderRadius: radii.pill },
});
