import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";

export function HomeStateCard({
  title,
  body,
  isAlert = false,
  action,
  onAction,
  testID,
}: {
  readonly title: string;
  readonly body: string;
  readonly isAlert?: boolean;
  readonly action?: string;
  readonly onAction?: () => void;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Card testID={testID} accessibilityLiveRegion={isAlert ? "polite" : "none"}>
      <View style={styles.stack}>
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="body" color={colors.mutedForeground}>
          {body}
        </Text>
      </View>
      {action && onAction ? (
        <Button
          label={action}
          variant="secondary"
          onPress={onAction}
          testID={testID ? `${testID}-action` : undefined}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xxs },
});
