import React from "react";
import { StyleSheet, View } from "react-native";
import { libraryStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { ChildSummary } from "../../types/domain";
import { AppText } from "../atoms/AppText";
import { IconButton } from "../atoms/IconButton";

export interface LibraryHeaderProps {
  readonly child: ChildSummary;
  readonly onBack: () => void;
  readonly onEditChild: () => void;
}

/** Header never waits on the list: it renders from the child passed in by navigation. */
export const LibraryHeader: React.FC<LibraryHeaderProps> = ({
  child,
  onBack,
  onEditChild,
}) => (
  <View style={styles.header}>
    <View style={styles.start}>
      <IconButton
        icon="chevron-left"
        directional
        tone="default"
        accessibilityLabel={libraryStrings.back}
        onPress={onBack}
        testID="back-button"
      />
      <View style={styles.title}>
        <AppText
          variant="displayMd"
          numberOfLines={1}
          accessibilityRole="header"
        >
          {libraryStrings.title(child.firstName, child.ageBand)}
        </AppText>
      </View>
    </View>
    <IconButton
      icon="edit"
      accessibilityLabel={libraryStrings.editChild}
      onPress={onEditChild}
      testID="edit-child-button"
    />
  </View>
);

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  start: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 1,
    minWidth: 0,
  },
  title: { flexShrink: 1, minWidth: 0 },
});

export default LibraryHeader;
