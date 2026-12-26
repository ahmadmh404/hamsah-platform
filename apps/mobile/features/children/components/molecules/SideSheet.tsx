import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { sheetCopy } from "../../data/copy";

export interface SideSheetProps {
  readonly title: string;
  /** Called by the close button and by a tap on the scrim. The sheet decides whether that really closes. */
  readonly onRequestClose: () => void;
  readonly children: ReactNode;
  /** Pinned below the scrolling content (save, delete). */
  readonly footer?: ReactNode;
  readonly testID?: string;
}

/**
 * Full height panel docked to the end edge (the left in RTL) over a soft
 * scrim, as drawn for the overlays. It lives inside a transparent modal
 * route, so the screen behind stays visible.
 */
export function SideSheet({
  title,
  onRequestClose,
  children,
  footer,
  testID,
}: SideSheetProps) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.root} testID={testID}>
      <Pressable
        style={[styles.scrim, { backgroundColor: `${colors.foreground}99` }]}
        onPress={onRequestClose}
        accessibilityRole="button"
        accessibilityLabel={sheetCopy.close}
        testID="sheet-scrim"
      />
      <SafeAreaView
        style={[
          styles.panel,
          { backgroundColor: colors.card, borderStartColor: colors.border },
        ]}
        accessibilityViewIsModal
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.titleWrap}>
            <Text
              variant="heading"
              accessibilityRole="header"
              numberOfLines={2}
            >
              {title}
            </Text>
          </View>
          <Pressable
            onPress={onRequestClose}
            accessibilityRole="button"
            accessibilityLabel={sheetCopy.close}
            testID="sheet-close"
            style={({ pressed }) => [
              styles.closeButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text variant="heading" color={colors.mutedForeground}>
              ×
            </Text>
          </Pressable>
        </View>
        <View style={styles.body}>{children}</View>
        {footer ? (
          <View
            style={[
              styles.footer,
              { borderTopColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            {footer}
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  // In RTL a row starts at the right, so the panel (last child) sits at the
  // left, the end edge.
  root: { flex: 1, flexDirection: "row" },
  scrim: { flex: 1 },
  panel: {
    width: 340,
    maxWidth: "90%",
    borderStartWidth: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  titleWrap: { flex: 1 },
  closeButton: {
    width: shape.touchTarget,
    height: shape.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  body: { flex: 1 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderBottomStartRadius: radii.control,
  },
});
