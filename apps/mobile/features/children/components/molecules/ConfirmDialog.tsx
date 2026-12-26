import { Modal, Pressable, StyleSheet, View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";

export interface ConfirmDialogProps {
  readonly visible: boolean;
  readonly title: string;
  readonly body: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly destructive?: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly testID?: string;
}

/** Small centered question with two buttons. Used before anything that cannot be undone. */
export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
  testID = "confirm-dialog",
}: ConfirmDialogProps) {
  const { colors } = useHamsahTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[
            styles.backdrop,
            { backgroundColor: `${colors.foreground}4D` },
          ]}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          testID={`${testID}-backdrop`}
        />
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          accessibilityViewIsModal
          testID={testID}
        >
          <View style={styles.texts}>
            <Text variant="heading" accessibilityRole="header">
              {title}
            </Text>
            <Text color={colors.mutedForeground}>{body}</Text>
          </View>
          <View style={styles.actions}>
            <Button
              label={confirmLabel}
              variant={destructive ? "destructive" : "primary"}
              onPress={onConfirm}
              testID={`${testID}-confirm`}
            />
            <Button
              label={cancelLabel}
              variant="secondary"
              onPress={onCancel}
              testID={`${testID}-cancel`}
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
    maxWidth: 350,
    borderRadius: radii.dialog,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  texts: { gap: spacing.xs },
  actions: { gap: spacing.sm },
});
