import { StyleSheet, View } from "react-native";
import type { CheckInReminder } from "@hamsa/contracts";
import { Button, Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import {
  checkInCopy,
  displayChildName,
  homeCopy,
  triggerContextCheckInNouns,
} from "../../data/copy";

export function CheckInCard({
  reminder,
  onSnooze,
}: {
  readonly reminder: CheckInReminder;
  readonly onSnooze: (conversationId: string) => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card testID="checkin-card" accessibilityLabel={homeCopy.checkInSection}>
      <View style={styles.texts}>
        <Text variant="heading" accessibilityRole="header">
          {homeCopy.checkInSection}
        </Text>
        <Text variant="body" color={colors.mutedForeground}>
          {checkInCopy(
            displayChildName(reminder.childFirstName),
            triggerContextCheckInNouns[reminder.triggerContext],
          )}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          label={homeCopy.snooze}
          variant="secondary"
          onPress={() => onSnooze(reminder.conversationId)}
          testID="snooze-checkin-button"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  texts: { gap: spacing.xxs },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
});
