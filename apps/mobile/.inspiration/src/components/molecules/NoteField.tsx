import React, { useMemo } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type Palette,
} from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Icon } from "../atoms/Icon";

export interface NoteFieldProps {
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxLength: number;
}

/** Collapsed optional note, 140 characters. Screened server-side; never used to build guidance. */
export const NoteField: React.FC<NoteFieldProps> = ({
  open,
  onToggle,
  value,
  onChange,
  maxLength,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={intakeStrings.noteToggle}
        accessibilityState={{ expanded: open }}
        style={styles.toggle}
        testID="note-toggle"
      >
        <AppText variant="button">{intakeStrings.noteToggle}</AppText>
        <Icon name={open ? "expand-less" : "expand-more"} size={20} />
      </Pressable>
      {open ? (
        <View style={styles.panel}>
          <AppText variant="caption" tone="muted">
            {intakeStrings.noteLabel}
          </AppText>
          <TextInput
            value={value}
            onChangeText={(text) => onChange(text.slice(0, maxLength))}
            maxLength={maxLength}
            multiline
            numberOfLines={3}
            placeholder={intakeStrings.notePlaceholder}
            placeholderTextColor={palette.onMuted}
            accessibilityLabel={intakeStrings.noteLabel}
            style={styles.input}
            testID="note-input"
          />
          <View style={styles.counter}>
            <AppText variant="caption" tone="muted">
              {intakeStrings.noteCounter(value.length, maxLength)}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    toggle: {
      minHeight: layout.minTapTarget,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.control,
      backgroundColor: palette.muted,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    panel: { gap: spacing.xs },
    input: {
      ...typography.body,
      fontFamily: fontFamilies.body,
      minHeight: 96,
      padding: spacing.sm,
      borderRadius: radii.control,
      borderWidth: 1.5,
      borderColor: palette.input,
      backgroundColor: palette.surface,
      color: palette.onSurface,
      textAlignVertical: "top",
    },
    counter: { alignItems: "flex-end" },
  });

export default NoteField;
