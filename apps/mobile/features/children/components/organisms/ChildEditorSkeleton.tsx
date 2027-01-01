import { StyleSheet, View } from "react-native";
import { SkeletonBlock } from "@/components/ui";
import { spacing } from "@/design/tokens";
import { sheetCopy } from "../../data/copy";

/**
 * Child editor loading shape, derived from the form itself: a name field
 * (label, input, counter), the age label with three option cells, and the
 * gender label with two option cells plus its helper line.
 */
export function ChildEditorSkeleton() {
  return (
    <View
      style={styles.root}
      testID="child-editor-skeleton"
      accessible
      accessibilityLabel={sheetCopy.loading}
      accessibilityState={{ busy: true }}
    >
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <SkeletonBlock width={72} height={16} pill />
          <SkeletonBlock width={40} height={16} pill />
        </View>
        <SkeletonBlock height={56} />
      </View>

      <View style={styles.section}>
        <SkeletonBlock width={112} height={16} pill />
        <View style={styles.row} testID="child-editor-skeleton-age">
          {[0, 1, 2].map((index) => (
            <SkeletonBlock key={index} height={84} style={styles.cell} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SkeletonBlock width={64} height={16} pill />
        <View style={styles.row} testID="child-editor-skeleton-gender">
          {[0, 1].map((index) => (
            <SkeletonBlock key={index} height={68} style={styles.cell} />
          ))}
        </View>
        <SkeletonBlock width={192} height={14} pill />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 0 },
  section: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  row: { flexDirection: "row", gap: spacing.sm },
  cell: { flex: 1 },
});
