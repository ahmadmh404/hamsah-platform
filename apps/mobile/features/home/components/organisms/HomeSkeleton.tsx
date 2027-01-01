import { ScrollView, StyleSheet, View } from "react-native";
import { Card, SkeletonBlock } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";

/**
 * Home loading shape while children and selected-child data arrive:
 * a child-switcher rail, the main situation card, the check-in card, and
 * the earlier-situations list (01_home_2).
 */
export function HomeSkeleton({
  showChips = true,
}: {
  /** False when the child switcher is already rendered above the skeleton. */
  readonly showChips?: boolean;
}) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View
        accessibilityLabel={homeCopy.loading}
        accessibilityState={{ busy: true }}
        testID="home-loading"
      >
        <View style={styles.stack}>
          {showChips ? (
            <View
              style={styles.chips}
              accessibilityLabel={homeCopy.childrenLoading}
              testID="home-skeleton-chips"
            >
              <SkeletonBlock width={96} height={48} pill />
              <SkeletonBlock width={80} height={48} pill />
              <SkeletonBlock width={48} height={48} pill />
            </View>
          ) : null}

          <Card style={styles.card} elevated>
            <View style={styles.cardRow}>
              <View style={styles.cardTitles}>
                <SkeletonBlock width={112} height={16} pill />
                <SkeletonBlock width={224} height={28} />
              </View>
              <SkeletonBlock width={64} height={28} pill />
            </View>
            <SkeletonBlock height={56} />
          </Card>

          <Card style={styles.card} elevated>
            <View style={styles.cardTitles}>
              <SkeletonBlock width={144} height={24} />
              <SkeletonBlock height={16} pill />
            </View>
            <View style={styles.cardRow}>
              <SkeletonBlock width={128} height={48} />
              <SkeletonBlock width={80} height={24} pill />
            </View>
          </Card>

          <View style={styles.list}>
            <SkeletonBlock width={96} height={16} pill />
            <Card style={styles.listCard}>
              <SkeletonRow width={192} />
              <SkeletonRow width={160} divider />
              <SkeletonRow width={176} divider />
            </Card>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function SkeletonRow({
  width,
  divider = false,
}: {
  readonly width: number;
  readonly divider?: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.row,
        divider && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
      ]}
    >
      <SkeletonBlock width={width} height={20} pill />
      <SkeletonBlock width={64} height={16} pill />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: spacing.xl },
  stack: { gap: spacing.lg },
  chips: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  card: { gap: spacing.md, padding: spacing.lg },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  cardTitles: { flex: 1, gap: spacing.xs },
  list: { gap: spacing.xs },
  listCard: { paddingHorizontal: spacing.md, gap: 0 },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
});
