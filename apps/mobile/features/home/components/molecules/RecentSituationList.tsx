import { StyleSheet, View } from "react-native";
import type { RecentSituation } from "@hamsa/contracts";
import { Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import {
  formatDayMonth,
  formatSituationTitle,
  homeCopy,
} from "../../data/copy";

export function RecentSituationList({
  items,
}: {
  readonly items: readonly RecentSituation[];
}) {
  const { colors } = useHamsahTheme();
  if (items.length === 0) return null;
  return (
    <Card testID="earlier-situations">
      <Text variant="caption" color={colors.mutedForeground}>
        {homeCopy.earlierSection}
      </Text>
      {items.map((item, index) => {
        const title = formatSituationTitle(
          item.triggerContext,
          item.behaviorType,
        );
        const date = formatDayMonth(item.createdAt);
        return (
          <View
            key={item.conversationId}
            style={[
              styles.row,
              index > 0 && {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View style={styles.rowTitle}>
              <Text variant="body" numberOfLines={2}>
                {title}
              </Text>
            </View>
            <Text variant="caption" color={colors.mutedForeground}>
              {date}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  rowTitle: { flex: 1 },
});
