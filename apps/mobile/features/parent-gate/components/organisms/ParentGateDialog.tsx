import { useMemo } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { useAuth } from "@clerk/expo";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { parentGateCopy } from "../../data/copy";
import { useParentGateChallenge } from "../../hooks/use-parent-gate-challenge";

export interface ParentGateDialogProps {
  readonly visible: boolean;
  readonly onPassed: (gateToken: string) => void;
  readonly onCancel: () => void;
}

/**
 * «للوالدين فقط»: pick the spoken Arabic number among six choices.
 * A tap outside does not dismiss it; only «إلغاء» (or the Android back button)
 * does. The API checks the answer and issues the one time gate token.
 */
export function ParentGateDialog({
  visible,
  onPassed,
  onCancel,
}: ParentGateDialogProps) {
  const { getToken } = useAuth();
  const { colors } = useHamsahTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const gate = useParentGateChallenge(getToken, visible, onPassed);
  const locked = gate.locked;
  const choicesDisabled = gate.choicesDisabled;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.backdrop} />
        <View
          style={styles.dialog}
          accessibilityViewIsModal
          testID="parent-gate"
        >
          <View style={styles.header}>
            <Text variant="heading" accessibilityRole="header">
              {parentGateCopy.title}
            </Text>
            {locked ? (
              <View
                style={styles.cooldown}
                accessibilityRole="text"
                accessibilityLiveRegion="polite"
                testID="gate-cooldown"
              >
                <Text variant="caption" color={colors.mutedForeground}>
                  {parentGateCopy.cooldown(gate.cooldownSeconds)}
                </Text>
              </View>
            ) : gate.phase === "ready" && gate.challenge ? (
              <Text color={colors.mutedForeground} testID="gate-prompt">
                {gate.challenge.prompt}
              </Text>
            ) : null}
            {gate.wrong && !locked ? (
              <Text
                variant="caption"
                color={colors.mutedForeground}
                accessibilityLiveRegion="polite"
                testID="gate-wrong"
              >
                {parentGateCopy.wrong}
              </Text>
            ) : null}
            {gate.checkFailed ? (
              <Text
                variant="caption"
                color={colors.mutedForeground}
                accessibilityLiveRegion="polite"
                testID="gate-check-failed"
              >
                {parentGateCopy.loadError}
              </Text>
            ) : null}
          </View>

          {gate.phase === "loading" ? (
            <View
              style={styles.grid}
              testID="gate-loading"
              accessible
              accessibilityLabel={parentGateCopy.loading}
              accessibilityState={{ busy: true }}
            >
              {[0, 1, 2, 3, 4, 5].map((cell) => (
                <View key={cell} style={[styles.cell, styles.skeletonCell]} />
              ))}
            </View>
          ) : null}
          {gate.phase === "failed" ? (
            <View
              style={styles.failed}
              accessibilityRole="alert"
              testID="gate-load-error"
            >
              <Text color={colors.mutedForeground}>
                {parentGateCopy.loadError}
              </Text>
              <Button
                label={parentGateCopy.retry}
                variant="secondary"
                onPress={gate.retry}
                testID="gate-retry"
              />
            </View>
          ) : null}
          {gate.phase === "ready" && gate.challenge ? (
            <View
              style={styles.grid}
              accessibilityRole="radiogroup"
              accessibilityLabel={
                locked
                  ? parentGateCopy.choicesDisabledLabel
                  : parentGateCopy.choicesLabel
              }
            >
              {gate.challenge.choices.map((choice, index) => (
                <View key={choice} style={styles.cell}>
                  <Button
                    label={choice}
                    variant="secondary"
                    disabled={choicesDisabled}
                    onPress={() => gate.choose(index)}
                    testID={`gate-choice-${index}`}
                  />
                </View>
              ))}
            </View>
          ) : null}

          <Button
            label={parentGateCopy.cancel}
            variant="quiet"
            onPress={onCancel}
            testID="gate-cancel"
          />
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ReturnType<typeof useHamsahTheme>["colors"]) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: `${colors.foreground}B3`,
    },
    dialog: {
      width: "100%",
      maxWidth: 350,
      backgroundColor: colors.card,
      borderRadius: radii.dialog,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.md,
      alignItems: "stretch",
    },
    header: { gap: spacing.xs, alignItems: "center" },
    cooldown: {
      alignSelf: "stretch",
      alignItems: "center",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.control,
      backgroundColor: colors.muted,
    },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    cell: { width: "48%", flexGrow: 1 },
    skeletonCell: {
      minHeight: 56,
      borderRadius: radii.control,
      backgroundColor: colors.muted,
    },
    failed: { gap: spacing.md },
  });
}
