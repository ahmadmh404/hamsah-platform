import { Pressable, StyleSheet, View } from "react-native";
import { Text, TextField } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { IntakeIcon } from "../atoms/IntakeAtoms";

/** Collapsed optional note, 140 characters. Screened server side; never stored. */
export function NoteField({
  open,
  onToggle,
  value,
  onChange,
  maxLength,
}: {
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxLength: number;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={intakeCopy.noteToggle}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [
          styles.toggle,
          { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 },
        ]}
        testID="note-toggle"
      >
        <Text variant="button">{intakeCopy.noteToggle}</Text>
        <IntakeIcon
          name={open ? "expand-less" : "expand-more"}
          size={20}
          color={colors.foreground}
        />
      </Pressable>
      {open ? (
        <TextField
          label={intakeCopy.noteLabel}
          value={value}
          onChangeText={(text) => onChange(text.slice(0, maxLength))}
          maxLength={maxLength}
          multiline
          numberOfLines={3}
          placeholder={intakeCopy.notePlaceholder}
          labelAccessory={
            <Text variant="caption" color={colors.mutedForeground}>
              {intakeCopy.noteCounter(value.length, maxLength)}
            </Text>
          }
          style={styles.input}
          testID="note-input"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  toggle: {
    minHeight: shape.touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.control,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  input: { minHeight: 96, textAlignVertical: "top" },
});
