import { StyleSheet, View } from "react-native";
import { Button } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";

/**
 * Pinned bottom action bar with the primary «موقف جديد» action, as drawn in
 * the Home design. The intake flow lands in a later slice, so the bar shows
 * the action and calls the provided handler when there is one.
 */
export function BottomActionBar({
  disabled = false,
  onPress,
}: {
  readonly disabled?: boolean;
  readonly onPress?: () => void;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.border },
      ]}
      testID="bottom-action-bar"
    >
      <Button
        label={homeCopy.newSituation}
        disabled={disabled}
        onPress={onPress ?? (() => undefined)}
        testID="new-situation-button"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
