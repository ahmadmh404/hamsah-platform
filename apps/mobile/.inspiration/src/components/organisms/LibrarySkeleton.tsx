import React from "react";
import { StyleSheet, View } from "react-native";
import { libraryStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing } from "../../theme/theme";
import { SkeletonBlock } from "../atoms/SkeletonBlock";

export interface LibrarySkeletonProps {
  readonly testID?: string;
}

const ROWS: ReadonlyArray<readonly [number, number]> = [
  [176, 64],
  [192, 96],
  [168, 64],
  [184, 80],
  [160, 64],
];

export const LibrarySkeleton: React.FC<LibrarySkeletonProps> = ({ testID }) => {
  const { palette } = useTheme();
  return (
    <View
      style={styles.stack}
      testID={testID}
      accessible
      accessibilityLabel={libraryStrings.loading}
      accessibilityState={{ busy: true }}
    >
      {ROWS.map(([titleWidth, badgeWidth], index) => (
        <View
          key={index}
          style={[
            styles.row,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.texts}>
            <SkeletonBlock width={titleWidth} height={20} pill />
            <SkeletonBlock width={96} height={16} pill />
          </View>
          <SkeletonBlock width={badgeWidth} height={28} pill />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: {
    minHeight: 64,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: radii.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  texts: { gap: spacing.xs, flex: 1 },
});

export default LibrarySkeleton;
