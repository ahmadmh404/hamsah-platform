import { StyleSheet, View } from "react-native";
import type { ActiveSituation } from "@hamsa/contracts";
import { Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import {
  displayChildName,
  formatSituationTitle,
  latestFor,
  situationBadgeByState,
  situationBadgeLabels,
} from "../../data/copy";
import { StatusBadge } from "../atoms/StatusBadge";

export function SituationCard({
  situation,
}: {
  readonly situation: ActiveSituation;
}) {
  const { colors } = useHamsahTheme();
  const name = displayChildName(situation.childFirstName);
  const badge = situationBadgeLabels[situationBadgeByState[situation.state]];
  return (
    <Card testID="active-situation-card">
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text variant="caption" color={colors.mutedForeground}>
            {latestFor(name)}
          </Text>
          <Text variant="heading" accessibilityRole="header">
            {formatSituationTitle(
              situation.triggerContext,
              situation.behaviorType,
            )}
          </Text>
        </View>
        <StatusBadge label={badge} testID="active-situation-badge" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  titles: { flex: 1, gap: spacing.xxs },
});
