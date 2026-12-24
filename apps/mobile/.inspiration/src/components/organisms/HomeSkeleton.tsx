import React from "react";
import { StyleSheet, View } from "react-native";
import { homeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import { Card } from "../atoms/Card";
import { SkeletonBlock } from "../atoms/SkeletonBlock";

export interface HomeSkeletonProps {
  readonly testID?: string;
}

export const HomeSkeleton: React.FC<HomeSkeletonProps> = ({ testID }) => (
  <View
    style={styles.stack}
    testID={testID}
    accessible
    accessibilityLabel={homeStrings.loading}
    accessibilityState={{ busy: true }}
  >
    <Card>
      <View style={styles.row}>
        <View style={styles.col}>
          <SkeletonBlock width={112} height={16} pill />
          <SkeletonBlock width={224} height={28} />
        </View>
        <SkeletonBlock width={64} height={28} pill />
      </View>
      <SkeletonBlock width="100%" height={56} />
    </Card>
    <Card variant="flat">
      <View style={styles.col}>
        <SkeletonBlock width={144} height={24} />
        <SkeletonBlock width="100%" height={16} pill />
      </View>
      <View style={styles.inline}>
        <SkeletonBlock width={128} height={48} />
        <SkeletonBlock width={80} height={24} pill />
      </View>
    </Card>
    <View style={styles.col}>
      <SkeletonBlock width={96} height={16} pill />
      <Card variant="flat">
        <SkeletonBlock width={192} height={20} pill />
        <SkeletonBlock width={160} height={20} pill />
        <SkeletonBlock width={176} height={20} pill />
      </Card>
    </View>
  </View>
);

const styles = StyleSheet.create({
  stack: { gap: spacing.lg },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  col: { gap: spacing.sm },
  inline: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
});

export default HomeSkeleton;
