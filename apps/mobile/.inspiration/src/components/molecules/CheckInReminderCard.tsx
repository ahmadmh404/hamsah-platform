import React from "react";
import { StyleSheet, View } from "react-native";
import { homeStrings, triggerContextCheckInNouns } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { CheckInReminder } from "../../types/home";
import { AppText } from "../atoms/AppText";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";

export interface CheckInReminderCardProps {
  readonly reminder: CheckInReminder;
  readonly onStart: (conversationId: string) => void;
  readonly onSnooze: (conversationId: string) => void;
}

export const CheckInReminderCard: React.FC<CheckInReminderCardProps> = ({
  reminder,
  onStart,
  onSnooze,
}) => (
  <Card
    variant="flat"
    accessibilityLabel={homeStrings.checkInSection}
    testID="checkin-card"
  >
    <View style={styles.texts}>
      <AppText variant="heading">{homeStrings.checkInSection}</AppText>
      <AppText tone="muted">
        {homeStrings.checkInCopy(
          reminder.childFirstName,
          triggerContextCheckInNouns[reminder.triggerContext],
        )}
      </AppText>
    </View>
    <View style={styles.actions}>
      <Button
        label={homeStrings.startCheckIn}
        variant="secondary"
        onPress={() => onStart(reminder.conversationId)}
        testID="start-checkin-button"
      />
      <Button
        label={homeStrings.snooze}
        variant="tertiary"
        onPress={() => onSnooze(reminder.conversationId)}
        testID="snooze-checkin-button"
      />
    </View>
  </Card>
);

const styles = StyleSheet.create({
  texts: { gap: spacing.xs },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
});

export default CheckInReminderCard;
