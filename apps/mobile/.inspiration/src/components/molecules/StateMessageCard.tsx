import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Button, type ButtonVariant } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { Icon, type IconName } from "../atoms/Icon";

export interface StateMessageCardProps {
  readonly title: string;
  readonly body: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
  readonly actionVariant?: ButtonVariant;
  readonly icon?: IconName;
  /** Error cards announce themselves to screen readers. */
  readonly isAlert?: boolean;
  readonly testID?: string;
}

/** One calm sentence, one primary action. Used for empty, first-run and error states. */
export const StateMessageCard: React.FC<StateMessageCardProps> = ({
  title,
  body,
  actionLabel,
  onAction,
  actionVariant = "primary",
  icon,
  isAlert = false,
  testID,
}) => (
  <Card accessibilityRole={isAlert ? "alert" : undefined} testID={testID}>
    <View style={styles.header}>
      {icon ? (
        <View style={styles.icon}>
          <Icon name={icon} size={24} />
        </View>
      ) : null}
      <View style={styles.texts}>
        <AppText variant="heading">{title}</AppText>
        <AppText tone="muted">{body}</AppText>
      </View>
    </View>
    <Button
      label={actionLabel}
      variant={actionVariant}
      fullWidth
      onPress={onAction}
      testID={testID ? `${testID}-action` : undefined}
    />
  </Card>
);

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  icon: { paddingTop: spacing.xs },
  texts: { flex: 1, gap: spacing.xs },
});

export default StateMessageCard;
