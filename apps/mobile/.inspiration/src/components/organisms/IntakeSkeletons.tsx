import React from "react";
import { StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import { Card } from "../atoms/Card";
import { SkeletonBlock } from "../atoms/SkeletonBlock";

export interface IntakeSkeletonProps {
  /** `review` mirrors the summary card; `step` mirrors a question with options. */
  readonly kind: "step" | "review";
}

export const IntakeSkeleton: React.FC<IntakeSkeletonProps> = ({ kind }) => (
  <View
    accessible
    accessibilityLabel={
      kind === "review"
        ? intakeStrings.loadingSummary
        : intakeStrings.loadingStep
    }
    accessibilityState={{ busy: true }}
    testID={kind === "review" ? "review-skeleton" : "step-skeleton"}
  >
    <Card>
      <View style={styles.col}>
        <SkeletonBlock width={192} height={28} />
        <SkeletonBlock width={144} height={16} pill />
      </View>
      {kind === "review" ? (
        <View style={styles.col}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.row}>
              <SkeletonBlock width={88} height={16} pill />
              <SkeletonBlock width={120} height={20} pill />
            </View>
          ))}
          <SkeletonBlock width="100%" height={48} />
        </View>
      ) : (
        <View style={styles.col}>
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBlock key={i} width="100%" height={64} />
          ))}
        </View>
      )}
    </Card>
  </View>
);

const styles = StyleSheet.create({
  col: { gap: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
});

export default IntakeSkeleton;
