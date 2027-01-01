import { StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { appStatusCopy } from "../../data/copy";
import { BrandMark } from "../atoms/BrandMark";
import { AppFrame } from "./AppFrame";

/**
 * Global app error screen (app_1): the brand crest, then a centered card
 * that says something unexpected happened, with a calm retry and a way back
 * to sign in. The copy reassures that the parent's data is safe.
 */
export function AppErrorScreen({
  onRetry,
  onBackToSignIn,
  testID = "app-error-screen",
}: {
  readonly onRetry?: () => void;
  readonly onBackToSignIn?: () => void;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <AppFrame testID={testID}>
      <View style={styles.stack}>
        <View style={styles.brand}>
          <BrandMark size={64} />
        </View>
        <View
          accessibilityRole="alert"
          testID="app-error-card"
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[styles.iconCircle, { backgroundColor: colors.muted }]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <MaterialIcons
              name="info-outline"
              size={28}
              color={colors.mutedForeground}
            />
          </View>
          <View style={styles.texts}>
            <Text variant="heading" align="center" accessibilityRole="header">
              {appStatusCopy.errorTitle}
            </Text>
            <Text color={colors.mutedForeground} align="center">
              {appStatusCopy.errorBody}
            </Text>
          </View>
          <View style={styles.actions}>
            {onRetry ? (
              <Button
                label={appStatusCopy.retry}
                onPress={onRetry}
                testID="app-error-retry"
              />
            ) : null}
            {onBackToSignIn ? (
              <Button
                label={appStatusCopy.backToSignIn}
                variant="secondary"
                onPress={onBackToSignIn}
                testID="app-error-sign-in"
              />
            ) : null}
          </View>
        </View>
      </View>
    </AppFrame>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.lg },
  brand: { alignItems: "center" },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.dialog,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.lg,
    ...shape.lightCardShadow,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { alignItems: "center", gap: spacing.xxs },
  actions: { width: "100%", gap: spacing.xs },
});
