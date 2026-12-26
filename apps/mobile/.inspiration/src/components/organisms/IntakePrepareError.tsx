import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { Icon } from "../atoms/Icon";

export interface IntakePrepareErrorProps {
  readonly onRetry: () => void;
  readonly onBackToReview: () => void;
}

/** Full-screen failure after submit. Answers are safe on the device; offer retry or going back to review. */
export const IntakePrepareError: React.FC<IntakePrepareErrorProps> = ({
  onRetry,
  onBackToReview,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.center}>
      <Card accessibilityRole="alert" testID="intake-prepare-error">
        <View style={styles.content}>
          <View style={styles.icon}>
            <Icon name="info-outline" size={24} />
          </View>
          <View style={styles.texts}>
            <AppText variant="displayMd" accessibilityRole="header">
              {intakeStrings.prepareErrorTitle}
            </AppText>
            <AppText tone="muted">{intakeStrings.prepareErrorBody}</AppText>
          </View>
          <View style={styles.actions}>
            <Button
              label={intakeStrings.retry}
              fullWidth
              onPress={onRetry}
              testID="prepare-retry-button"
            />
            <Button
              label={intakeStrings.backToReview}
              variant="tertiary"
              onPress={onBackToReview}
              testID="back-to-review-button"
            />
          </View>
        </View>
      </Card>
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    center: { flex: 1, justifyContent: "center", paddingVertical: spacing.xl },
    content: { alignItems: "center", gap: spacing.lg },
    icon: {
      width: 48,
      height: 48,
      borderRadius: radii.full,
      backgroundColor: palette.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    texts: { alignItems: "center", gap: spacing.sm },
    actions: { alignSelf: "stretch", gap: spacing.sm },
  });

export default IntakePrepareError;
