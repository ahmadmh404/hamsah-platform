import { Modal, Pressable, StyleSheet, View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import type { LeaveDialogMode } from "../../types";

/** Leave dialog: save and exit, discard and exit, or keep editing. */
export function LeaveIntakeDialog({
  visible,
  mode,
  onSave,
  onDiscard,
  onKeepEditing,
}: {
  readonly visible: boolean;
  readonly mode: LeaveDialogMode;
  readonly onSave: () => void;
  readonly onDiscard: () => void;
  readonly onKeepEditing: () => void;
}) {
  const { colors } = useHamsahTheme();
  const saving = mode === "saving";
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onKeepEditing}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[
            styles.backdrop,
            { backgroundColor: `${colors.foreground}4D` },
          ]}
          onPress={saving ? undefined : onKeepEditing}
          accessibilityRole="button"
          accessibilityLabel={intakeCopy.leaveKeepEditing}
          testID="leave-dialog-backdrop"
        />
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          accessibilityViewIsModal
          testID="leave-dialog"
        >
          <View style={styles.texts}>
            <Text variant="heading" accessibilityRole="header">
              {intakeCopy.leaveTitle}
            </Text>
            <Text color={colors.mutedForeground}>{intakeCopy.leaveBody}</Text>
            {mode === "save_failed" ? (
              <Text
                variant="caption"
                color={colors.destructive}
                accessibilityRole="alert"
                testID="leave-save-error"
              >
                {intakeCopy.leaveSaveError}
              </Text>
            ) : null}
          </View>
          <View style={styles.actions}>
            <Button
              label={intakeCopy.leaveSave}
              loading={saving}
              loadingLabel={intakeCopy.leaveSave}
              disabled={saving}
              onPress={onSave}
              testID="leave-save"
            />
            <Button
              label={intakeCopy.leaveDiscard}
              variant="destructive"
              disabled={saving}
              onPress={onDiscard}
              testID="leave-discard"
            />
            <Button
              label={intakeCopy.leaveKeepEditing}
              variant="quiet"
              onPress={onKeepEditing}
              testID="leave-keep-editing"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  backdrop: { ...StyleSheet.absoluteFill },
  dialog: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radii.dialog,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  texts: { gap: spacing.xs },
  actions: { gap: spacing.sm },
});
