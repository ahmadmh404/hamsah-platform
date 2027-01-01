import { Pressable, StyleSheet, View } from "react-native";
import type { RecentSituation } from "@hamsa/contracts";
import { Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import {
  formatDayMonth,
  formatSituationTitle,
  homeCopy,
} from "../../data/copy";

export function RecentSituationList({
  items,
  onOpen,
}: {
  readonly items: readonly RecentSituation[];
  readonly onOpen?: (conversationId: string) => void;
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
        const row = (
          <View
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
        return onOpen ? (
          <Pressable
            key={item.conversationId}
            onPress={() => onOpen(item.conversationId)}
            accessibilityRole="button"
            accessibilityLabel={`${title}، ${date}`}
            testID={`earlier-situation-${item.conversationId}`}
            style={({ pressed }) => [
              styles.pressable,
              { opacity: pressed ? 0.7 : 1, borderRadius: radii.control },
            ]}
          >
            {row}
          </Pressable>
        ) : (
          <View key={item.conversationId}>{row}</View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  pressable: { minHeight: 48, justifyContent: "center" },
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
