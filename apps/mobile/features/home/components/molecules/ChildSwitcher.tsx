import { ScrollView, StyleSheet } from "react-native";
import type { ChildSummary } from "@hamsa/contracts";
import { spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";
import { ChildChip } from "../atoms/ChildChip";

export function ChildSwitcher({
  children,
  selectedChildId,
  onSelectChild,
}: {
  readonly children: readonly ChildSummary[];
  readonly selectedChildId: string;
  readonly onSelectChild: (childId: string) => void;
}) {
  return (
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xs, paddingVertical: spacing.xs },
});
