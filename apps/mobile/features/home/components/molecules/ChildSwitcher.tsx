import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import type { ChildSummary } from "@hamsa/contracts";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";
import { canAddChild } from "../../lib/view-model";
import { ChildChip } from "../atoms/ChildChip";
import { HomeIcon } from "../atoms/HomeIcon";

export function ChildSwitcher({
  children,
  selectedChildId,
  onSelectChild,
  onAddChild,
}: {
  readonly children: readonly ChildSummary[];
  readonly selectedChildId: string;
  readonly onSelectChild: (childId: string) => void;
  readonly onAddChild?: () => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    // The wrapper stops the horizontal scroll view from growing in a flex
    // column (on web it otherwise stretches the chips vertically).
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={homeCopy.childSwitcher}
        contentContainerStyle={styles.content}
        testID="child-switcher"
      >
        {children.map((child) => (
          <ChildChip
            key={child.childId}
            child={child}
            selected={child.childId === selectedChildId}
            onPress={() => onSelectChild(child.childId)}
          />
        ))}
        {onAddChild && canAddChild(children) ? (
          <Pressable
            onPress={onAddChild}
            accessibilityRole="button"
            accessibilityLabel={homeCopy.addChild}
            testID="add-child-chip"
            style={({ pressed }) => [
              styles.addChip,
              {
                borderColor: colors.input,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <HomeIcon name="add" />
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexGrow: 0, flexShrink: 0 },
  content: {
    gap: spacing.xs,
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  addChip: {
    width: shape.touchTarget,
    height: shape.touchTarget,
    borderWidth: 1,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
});
