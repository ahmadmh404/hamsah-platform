import { useEffect } from "react";
import {
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { useParentGate } from "@/features/parent-gate";
import { ChildForm } from "../components/organisms/ChildForm";
import { ConfirmDialog } from "../components/molecules/ConfirmDialog";
import { SideSheet } from "../components/molecules/SideSheet";
import { childEditorCopy, sheetCopy } from "../data/copy";
import { useChildEditor } from "../hooks/use-child-editor";

export interface ChildEditorScreenProps {
  /** Null adds a new child. */
  readonly childId: string | null;
  readonly onClose: (reason: "saved" | "deleted" | "dismissed") => void;
}

/**
 * Child editor overlay: add and edit, delete behind a confirm and the Parent
 * Gate, and discard confirmation on unsaved changes.
 */
export function ChildEditorScreen({
  childId,
  onClose,
}: ChildEditorScreenProps) {
  const { colors } = useHamsahTheme();
  const requestGate = useParentGate();
  const editor = useChildEditor(childId, { requestGate, onClose });
  const { phase, mode } = editor;
  const saving = editor.saveStatus === "saving";
  const deleting = editor.deleteStatus === "deleting";
  const locked = saving || deleting;

  // Hardware back asks to close, which may ask about unsaved changes first.
  // BackHandler is Android only; on web and iOS it throws or does nothing.
  const requestClose = editor.requestClose;
  useEffect(() => {
    if (Platform.OS !== "android") return undefined;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (!locked) requestClose();
        return true;
      },
    );
    return () => subscription.remove();
  }, [locked, requestClose]);

  const failureText =
    editor.saveFailure === "limit_reached"
      ? childEditorCopy.limitReached(5)
      : editor.saveFailure === "network"
        ? childEditorCopy.saveError
        : null;

  const footer =
    phase === "ready" ? (
      <>
        <Button
          label={saving ? childEditorCopy.saving : childEditorCopy.save}
          loading={saving}
          disabled={locked}
          onPress={editor.save}
          testID="child-save"
        />
        {mode === "edit" ? (
          <Button
            label={
              deleting ? childEditorCopy.deleting : childEditorCopy.deleteChild
            }
            variant="destructive"
            disabled={locked}
            onPress={editor.askDelete}
            testID="child-delete"
          />
        ) : null}
      </>
    ) : null;

  return (
    <SideSheet
      title={mode === "add" ? childEditorCopy.addTitle : childEditorCopy.title}
      onRequestClose={() => {
        if (!locked) editor.requestClose();
      }}
      footer={footer}
      testID="child-editor"
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {phase === "loading" ? (
          <View
            style={styles.skeleton}
            testID="child-editor-skeleton"
            accessible
            accessibilityLabel={sheetCopy.loading}
            accessibilityState={{ busy: true }}
          >
            <View
              style={[styles.skeletonBlock, { backgroundColor: colors.muted }]}
            />
            <View
              style={[
                styles.skeletonBlock,
                styles.skeletonTall,
                { backgroundColor: colors.muted },
              ]}
            />
            <View
              style={[styles.skeletonBlock, { backgroundColor: colors.muted }]}
            />
          </View>
        ) : null}
        {phase === "failed" ? (
          <View
            style={styles.message}
            accessibilityRole="alert"
            testID="child-editor-load-error"
          >
            <Text color={colors.mutedForeground}>{sheetCopy.loadError}</Text>
            <Button
              label={sheetCopy.retry}
              variant="secondary"
              onPress={editor.retryLoad}
              testID="child-editor-retry"
            />
          </View>
        ) : null}
        {phase === "missing" ? (
          <View
            style={styles.message}
            accessibilityRole="alert"
            testID="child-editor-missing"
          >
            <Text color={colors.mutedForeground}>
              {childEditorCopy.notFound}
            </Text>
            <Button
              label={sheetCopy.close}
              variant="secondary"
              onPress={() => onClose("dismissed")}
              testID="child-editor-missing-close"
            />
          </View>
        ) : null}
        {phase === "ready" ? (
          <>
            <ChildForm
              values={editor.values}
              errors={editor.errors}
              disabled={locked}
              onName={editor.setName}
              onAge={editor.setAge}
              onGender={editor.setGender}
            />
            {failureText ? (
              <Text
                variant="caption"
                color={colors.destructive}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                testID="child-save-error"
              >
                {failureText}
              </Text>
            ) : null}
            {editor.deleteStatus === "failed" ? (
              <Text
                variant="caption"
                color={colors.destructive}
                accessibilityRole="alert"
                testID="child-delete-error"
              >
                {childEditorCopy.deleteError}
              </Text>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={editor.confirmingDelete}
        title={childEditorCopy.deleteTitle(
          editor.values.firstName.trim() || childEditorCopy.neutralChildName,
        )}
        body={childEditorCopy.deleteBody}
        confirmLabel={childEditorCopy.deleteConfirm}
        cancelLabel={sheetCopy.deleteCancel}
        destructive
        onConfirm={editor.confirmDelete}
        onCancel={editor.cancelDelete}
        testID="delete-dialog"
      />
      <ConfirmDialog
        visible={editor.confirmingDiscard}
        title={childEditorCopy.discardTitle}
        body={childEditorCopy.discardBody}
        confirmLabel={childEditorCopy.discardConfirm}
        cancelLabel={childEditorCopy.keepEditing}
        destructive
        onConfirm={editor.discard}
        onCancel={editor.keepEditing}
        testID="discard-dialog"
      />
    </SideSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  skeleton: { gap: spacing.md, paddingVertical: spacing.md },
  skeletonBlock: { height: 52, borderRadius: 12 },
  skeletonTall: { height: 84 },
  message: { gap: spacing.md, paddingVertical: spacing.md },
});
