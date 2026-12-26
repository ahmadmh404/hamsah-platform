import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { displayChildName, childChipLabel } from "@/features/home/data/copy";
import {
  channelOptions,
  formatQuietHours,
  quietHoursPresets,
  settingsCopy,
} from "../../data/copy";
import { isQuietHoursSelected } from "../../lib/view-model";
import type { UseSettingsSheetResult } from "../../hooks/use-settings-sheet";
import { PillOption } from "../molecules/PillOption";
import { SettingsSection } from "../molecules/SettingsSection";
import { SwitchRow } from "../molecules/SwitchRow";
import { ThemeSegments } from "../molecules/ThemeSegments";

export interface SettingsContentProps {
  readonly state: UseSettingsSheetResult;
  readonly onEditChild: (childId: string) => void;
  readonly onAddChild: () => void;
}

export function SettingsContent({
  state,
  onEditChild,
  onAddChild,
}: SettingsContentProps) {
  const { colors } = useHamsahTheme();
  const { settings } = state;
  if (!settings) return null;
  const { reminders } = settings;
  const remindersOff = !reminders.checkInReminderEnabled;

  return (
    <View>
      <SettingsSection title={settingsCopy.account} testID="section-account">
        {settings.account.email ? (
          <View style={styles.keyValue}>
            <Text>{settingsCopy.email}</Text>
            <Text
              variant="caption"
              color={colors.mutedForeground}
              testID="account-email"
            >
              {settings.account.email}
            </Text>
          </View>
        ) : null}
        <View style={styles.stack}>
          <Text variant="caption" color={colors.mutedForeground}>
            {settingsCopy.theme}
          </Text>
          <ThemeSegments value={settings.theme} onChange={state.setTheme} />
        </View>
      </SettingsSection>

      <SettingsSection
        title={settingsCopy.reminders}
        testID="section-reminders"
      >
        <SwitchRow
          label={settingsCopy.weeklyReminder}
          value={reminders.checkInReminderEnabled}
          onValueChange={state.setReminderEnabled}
          testID="reminder-switch"
        />
        <View style={styles.stack}>
          <Text variant="caption" color={colors.mutedForeground}>
            {settingsCopy.channel}
          </Text>
          <View
            style={styles.pills}
            accessibilityRole="radiogroup"
            accessibilityLabel={settingsCopy.channel}
          >
            {channelOptions.map((option) => (
              <PillOption
                key={option.id}
                label={option.label}
                selected={reminders.channel === option.id}
                disabled={remindersOff}
                onPress={() => state.setChannel(option.id)}
                testID={`channel-${option.id}`}
              />
            ))}
          </View>
        </View>
        <View style={styles.stack}>
          <View style={styles.keyValue}>
            <Text>{settingsCopy.quietHours}</Text>
            <Text
              variant="caption"
              color={colors.mutedForeground}
              testID="quiet-hours-value"
            >
              {formatQuietHours(
                reminders.quietHours.start,
                reminders.quietHours.end,
              )}
            </Text>
          </View>
          <View
            style={styles.pills}
            accessibilityRole="radiogroup"
            accessibilityLabel={settingsCopy.quietHours}
          >
            {quietHoursPresets.map((preset) => (
              <PillOption
                key={`${preset.start}-${preset.end}`}
                label={formatQuietHours(preset.start, preset.end)}
                selected={isQuietHoursSelected(settings, preset)}
                disabled={remindersOff}
                compact
                onPress={() => state.setQuietHours(preset)}
                testID={`quiet-${preset.start.replace(":", "")}`}
              />
            ))}
          </View>
        </View>
        {state.saveFailed ? (
          <Text
            variant="caption"
            color={colors.destructive}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="settings-save-error"
          >
            {settingsCopy.saveError}
          </Text>
        ) : null}
      </SettingsSection>

      <SettingsSection title={settingsCopy.children} testID="section-children">
        {state.children.length === 0 ? (
          <Text
            variant="caption"
            color={colors.mutedForeground}
            testID="no-children"
          >
            {settingsCopy.noChildren}
          </Text>
        ) : null}
        <View style={styles.list}>
          {state.children.map((child) => (
            <View
              key={child.childId}
              style={[
                styles.childRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              testID={`child-row-${child.childId}`}
            >
              <View style={styles.childName}>
                <Text numberOfLines={1}>
                  {childChipLabel(
                    displayChildName(child.firstName),
                    child.ageYears,
                  )}
                </Text>
              </View>
              <Pressable
                onPress={() => onEditChild(child.childId)}
                accessibilityRole="button"
                accessibilityLabel={settingsCopy.editChild(
                  displayChildName(child.firstName),
                )}
                style={styles.editButton}
                testID={`edit-child-${child.childId}`}
              >
                <Text variant="button" color={colors.primary}>
                  ✎
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
        {state.canAddChild ? (
          <Pressable
            onPress={onAddChild}
            accessibilityRole="button"
            accessibilityLabel={settingsCopy.addChild}
            style={styles.addRow}
            testID="settings-add-child"
          >
            <Text variant="button" color={colors.primary}>
              + {settingsCopy.addChild}
            </Text>
          </Pressable>
        ) : (
          <Text
            variant="caption"
            color={colors.mutedForeground}
            testID="child-limit"
          >
            {settingsCopy.childLimit(5)}
          </Text>
        )}
      </SettingsSection>

      <View style={styles.footer}>
        <Text variant="caption" color={colors.mutedForeground}>
          {settingsCopy.disclaimer}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  keyValue: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  stack: { gap: spacing.xs },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  list: { gap: spacing.xs },
  childRow: {
    minHeight: 48,
    paddingStart: spacing.md,
    paddingEnd: spacing.xs,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  childName: { flex: 1 },
  editButton: {
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  addRow: {
    minHeight: 48,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  footer: { paddingTop: spacing.md, paddingBottom: spacing.sm },
});
