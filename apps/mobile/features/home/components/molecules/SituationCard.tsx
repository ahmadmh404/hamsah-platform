import { StyleSheet, View } from "react-native";
import type { ActiveSituation } from "@hamsa/contracts";
import { Button, Card, Text } from "@/components/ui";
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
  onOpen,
}: {
  readonly situation: ActiveSituation;
  readonly onOpen?: (conversationId: string) => void;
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
      {onOpen ? (
        <Button
          label="افتح الموقف"
          onPress={() => onOpen(situation.conversationId)}
          testID="open-situation-button"
          style={styles.action}
        />
      ) : null}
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
  action: { marginTop: spacing.sm },
});
