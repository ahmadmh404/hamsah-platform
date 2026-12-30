import { Pressable, StyleSheet, View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { IntakeIcon } from "../atoms/IntakeAtoms";

/** «رجوع» at the start edge, the primary action at the end edge. */
export function IntakeBottomBar({
  primaryLabel,
  onPrimary,
  onBack,
  primaryDisabled = false,
  backDisabled = false,
}: {
  readonly primaryLabel: string;
  readonly onPrimary: () => void;
  readonly onBack: () => void;
  readonly primaryDisabled?: boolean;
  readonly backDisabled?: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.border },
      ]}
      testID="intake-bottom-bar"
    >
      <Pressable
        onPress={onBack}
        disabled={backDisabled}
        accessibilityRole="button"
        accessibilityLabel={intakeCopy.back}
        accessibilityState={{ disabled: backDisabled }}
        style={({ pressed }) => [
          styles.back,
          pressed && { backgroundColor: colors.muted },
          backDisabled && styles.disabled,
        ]}
        testID="intake-back-button"
      >
        <IntakeIcon
          name="arrow-back"
          size={20}
          color={colors.mutedForeground}
        />
        <Text variant="button" color={colors.mutedForeground}>
          {intakeCopy.back}
        </Text>
      </Pressable>
      <View style={styles.primary}>
        <Button
          label={primaryLabel}
          disabled={primaryDisabled}
          onPress={onPrimary}
          testID="intake-primary-button"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  back: {
    minHeight: shape.touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.control,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  disabled: { opacity: 0.5 },
  primary: { flex: 1 },
});
