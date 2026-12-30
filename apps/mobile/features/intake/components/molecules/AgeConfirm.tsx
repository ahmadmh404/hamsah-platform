import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { intakeCopy } from "../../data/copy";
import { IntakeChip } from "../atoms/IntakeAtoms";
import { AgeYears } from "@/features/children/types";

const AGES: readonly (3 | 4 | 5)[] = [3, 4, 5];

/**
 * Age at the time of the situation. Changing it here does not edit the
 * child's profile.
 */
export function AgeConfirm({
  age,
  onChangeAge,
}: {
  readonly age: AgeYears;
  readonly onChangeAge: (age: AgeYears) => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <IntakeChip label={intakeCopy.ageChip(age)} testID="age-chip" />
        <Button
          label={intakeCopy.editAge}
          variant="quiet"
          onPress={() => setEditing((open) => !open)}
          testID="edit-age-button"
        />
      </View>
      {editing ? (
        <View
          style={styles.picker}
          accessibilityLabel={intakeCopy.agePicker}
          testID="age-picker"
        >
          {AGES.map((option) => (
            <IntakeChip
              key={option}
              label={intakeCopy.ageOption(option)}
              selected={option === age}
              onPress={() => onChangeAge(option)}
              testID={`age-option-${option}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Small caption line above the question, e.g. «النوم · 4 سنوات». */
export function QuestionHeader({
  question,
  eyebrow,
  hint,
  extra,
}: {
  readonly question: string;
  readonly eyebrow?: string;
  readonly hint?: string;
  readonly extra?: ReactNode;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View style={styles.header}>
      {eyebrow ? (
        <Text variant="caption" color={colors.mutedForeground}>
          {eyebrow}
        </Text>
      ) : null}
      <Text variant="heading" accessibilityRole="header">
        {question}
      </Text>
      {hint ? (
        <Text variant="caption" color={colors.mutedForeground}>
          {hint}
        </Text>
      ) : null}
      {extra}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  picker: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  header: { gap: spacing.sm },
});
