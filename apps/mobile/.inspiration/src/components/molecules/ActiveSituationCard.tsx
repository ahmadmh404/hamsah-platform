import React from "react";
import { StyleSheet, View } from "react-native";
import {
  homeStrings,
  situationBadgeByState,
  situationBadgeLabels,
} from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { ActiveSituation } from "../../types/home";
import { formatSituationTitle } from "../../utils/formatters";
import { AppText } from "../atoms/AppText";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";

export interface ActiveSituationCardProps {
  readonly situation: ActiveSituation;
  readonly onOpen: (conversationId: string) => void;
}

export const ActiveSituationCard: React.FC<ActiveSituationCardProps> = ({
  situation,
  onOpen,
}) => (
  <Card
    accessibilityLabel={homeStrings.activeSection}
    testID="active-situation-card"
  >
    <View style={styles.header}>
      <View style={styles.titles}>
        <AppText variant="caption" tone="muted">
          {homeStrings.latestFor(situation.childFirstName)}
        </AppText>
        <AppText variant="heading">
          {formatSituationTitle(
            situation.triggerContext,
            situation.behaviorType,
          )}
        </AppText>
      </View>
      <Badge
        label={situationBadgeLabels[situationBadgeByState[situation.state]]}
        testID="active-situation-badge"
      />
    </View>
    <Button
      label={homeStrings.openSituation}
      fullWidth
      onPress={() => onOpen(situation.conversationId)}
      testID="open-situation-button"
    />
  </Card>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  titles: { flex: 1, gap: spacing.xs },
});

export default ActiveSituationCard;
