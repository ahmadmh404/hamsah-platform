import React from "react";
import { StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { IconButton } from "../atoms/IconButton";
import { StepProgress } from "./StepProgress";

export interface IntakeHeaderProps {
  readonly step: number;
  readonly total: number;
  readonly onBack: () => void;
}

export const IntakeHeader: React.FC<IntakeHeaderProps> = ({
  step,
  total,
  onBack,
}) => (
  <View style={styles.header}>
    <View style={styles.titleRow}>
      <IconButton
        icon="chevron-left"
        directional
        tone="default"
        accessibilityLabel={intakeStrings.back}
        onPress={onBack}
        testID="intake-back-icon"
      />
      <AppText variant="displayMd" accessibilityRole="header">
        {intakeStrings.title}
      </AppText>
    </View>
    <StepProgress step={step} total={total} />
  </View>
);

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
});

export default IntakeHeader;
