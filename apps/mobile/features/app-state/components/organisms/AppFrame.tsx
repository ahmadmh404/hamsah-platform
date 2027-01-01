import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { safeAreaEdges, shape, spacing } from "@/design/tokens";

/**
 * Full-screen background frame shared by the app loading and global error
 * screens: safe area, page gutters, centered content, and an optional
 * caption pinned at the bottom.
 */
export function AppFrame({
  children,
  bottom,
  testID,
}: {
  readonly children: ReactNode;
  readonly bottom?: string;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <SafeAreaView
      edges={[...safeAreaEdges]}
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <View style={[styles.column, { flex: 1 }]} testID={testID}>
        <View style={styles.spacer} aria-hidden />
        <View style={styles.center}>{children}</View>
        {bottom ? (
          <View style={styles.footer}>
            <Text
              variant="caption"
              color={colors.mutedForeground}
              align="center"
            >
              {bottom}
            </Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  column: {
    width: "100%",
    maxWidth: shape.maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: shape.pageGutter,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  spacer: { height: spacing.xl },
  center: { flex: 1, justifyContent: "center" },
  footer: { alignItems: "center" },
});
