import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { SideSheet } from "@/features/children/components/molecules/SideSheet";
import { settingsCopy } from "../data/copy";
import { useSettingsSheet } from "../hooks/use-settings-sheet";
import { SettingsContent } from "../components/organisms/SettingsContent";

export interface SettingsScreenProps {
  readonly onClose: () => void;
  readonly onEditChild: (childId: string) => void;
  readonly onAddChild: () => void;
}

/**
 * Settings and privacy overlay: account, theme, reminders, and children.
 * Export and delete all data are deferred to spec 12.
 */
export function SettingsScreen({
  onClose,
  onEditChild,
  onAddChild,
}: SettingsScreenProps) {
  const { colors } = useHamsahTheme();
  const state = useSettingsSheet();
  return (
    <SideSheet
      title={settingsCopy.title}
      onRequestClose={onClose}
      testID="settings-sheet"
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {state.phase === "loading" ? (
          <View
            style={styles.skeleton}
            testID="settings-skeleton"
            accessible
            accessibilityLabel={settingsCopy.loading}
            accessibilityState={{ busy: true }}
          >
            {[40, 100, 40, 100, 100, 40, 100, 100].map((width, index) => (
              <View
                key={index}
                style={[
                  styles.skeletonBlock,
                  { width: `${width}%`, backgroundColor: colors.muted },
                ]}
              />
            ))}
          </View>
        ) : null}
        {state.phase === "failed" ? (
          <View
            style={styles.message}
            accessibilityRole="alert"
            testID="settings-load-error"
          >
            <Text color={colors.mutedForeground}>{settingsCopy.loadError}</Text>
            <Button
              label={settingsCopy.retry}
              variant="secondary"
              onPress={state.retryLoad}
              testID="settings-retry"
            />
          </View>
        ) : null}
        {state.phase === "ready" ? (
          <SettingsContent
            state={state}
            onEditChild={onEditChild}
            onAddChild={onAddChild}
          />
        ) : null}
      </ScrollView>
    </SideSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  skeleton: { gap: spacing.md, paddingVertical: spacing.md },
  skeletonBlock: { height: 44, borderRadius: 12, alignSelf: "flex-start" },
  message: { gap: spacing.md, paddingVertical: spacing.md },
});
