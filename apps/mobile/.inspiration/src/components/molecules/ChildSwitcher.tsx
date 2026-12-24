import React from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { homeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { ChildSummary } from "../../types/domain";
import { Chip } from "../atoms/Chip";

export interface ChildSwitcherProps {
  readonly items: readonly ChildSummary[];
  readonly selectedChildId: string | null;
  readonly canAddChild: boolean;
  readonly onSelectChild: (childId: string) => void;
  readonly onAddChild: () => void;
}

export const ChildSwitcher: React.FC<ChildSwitcherProps> = ({
  items,
  selectedChildId,
  canAddChild,
  onSelectChild,
  onAddChild,
}) => (
  <View accessibilityLabel={homeStrings.childSwitcher}>
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={items}
      keyExtractor={(child) => child.childId}
      contentContainerStyle={styles.content}
      accessibilityLabel={homeStrings.childrenGroup}
      renderItem={({ item }) => (
        <Chip
          label={homeStrings.childChip(item.firstName, item.ageBand)}
          accessibilityLabel={homeStrings.childChipA11y(
            item.firstName,
            item.ageBand,
          )}
          selected={item.childId === selectedChildId}
          onPress={() => onSelectChild(item.childId)}
          testID={`child-chip-${item.childId}`}
        />
      )}
      ListFooterComponent={
        canAddChild ? (
          <Chip
            icon="add"
            accessibilityLabel={homeStrings.addChild}
            onPress={onAddChild}
            testID="add-child-chip"
          />
        ) : undefined
      }
    />
  </View>
);

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.xs, alignItems: "center" },
});

export default ChildSwitcher;
