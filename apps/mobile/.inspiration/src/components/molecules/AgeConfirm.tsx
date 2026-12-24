import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { intakeStrings } from "../../data/mockData";
import { spacing } from "../../theme/theme";
import type { AgeBand } from "../../types/domain";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";

export interface AgeConfirmProps {
  readonly age: AgeBand;
  readonly onChangeAge: (age: AgeBand) => void;
}

const AGES: readonly AgeBand[] = [3, 4, 5];

/** Age at the time of the situation. Changing it here does not edit the child's profile. */
export const AgeConfirm: React.FC<AgeConfirmProps> = ({ age, onChangeAge }) => {
  const [editing, setEditing] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Badge label={intakeStrings.ageChip(age)} testID="age-chip" />
        <Button
          label={intakeStrings.editAge}
          variant="tertiary"
          onPress={() => setEditing((open) => !open)}
          testID="edit-age-button"
        />
      </View>
      {editing ? (
        <View
          style={styles.picker}
          accessibilityLabel={intakeStrings.agePicker}
          testID="age-picker"
        >
          {AGES.map((option) => (
            <Chip
              key={option}
              label={intakeStrings.ageOption(option)}
              accessibilityLabel={intakeStrings.ageOption(option)}
              selected={option === age}
              onPress={() => onChangeAge(option)}
              testID={`age-option-${option}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};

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
});

export default AgeConfirm;
