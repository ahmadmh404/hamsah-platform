import { StyleSheet, View } from "react-native";
import { Text, TextField } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import {
  childAgeOptions,
  childEditorCopy,
  genderLabels,
  genderOrder,
} from "../../data/copy";
import type { ChildFormErrors, ChildFormValues } from "../../types";
import { OptionCell } from "../molecules/OptionCell";

export interface ChildFormProps {
  readonly values: ChildFormValues;
  readonly errors: ChildFormErrors;
  readonly disabled: boolean;
  readonly onName: (name: string) => void;
  readonly onAge: (age: ChildFormValues["ageYears"]) => void;
  readonly onGender: (gender: ChildFormValues["gender"]) => void;
}

export function ChildForm({
  values,
  errors,
  disabled,
  onName,
  onAge,
  onGender,
}: ChildFormProps) {
  const { colors } = useHamsahTheme();
  const nameLength = values.firstName.length;
  return (
    <View>
      <View style={[styles.section, { borderBottomColor: colors.border }]}>
        <TextField
          label={childEditorCopy.nameLabel}
          placeholder={childEditorCopy.namePlaceholder}
          value={values.firstName}
          onChangeText={onName}
          errorText={errors.firstName}
          labelAccessory={
            <Text variant="caption" color={colors.mutedForeground}>
              {`${nameLength} / ${childEditorCopy.nameLimit}`}
            </Text>
          }
          editable={!disabled}
          maxLength={60}
          testID="child-name"
        />
      </View>

      <View style={[styles.section, { borderBottomColor: colors.border }]}>
        <Text variant="caption" color={colors.mutedForeground}>
          {childEditorCopy.ageLabel}
        </Text>
        <View style={styles.row} accessibilityRole="radiogroup">
          {childAgeOptions.map((age) => (
            <OptionCell
              key={age}
              label={String(age)}
              sublabel={childEditorCopy.years}
              accessibilityLabel={`${age} ${childEditorCopy.years}`}
              selected={values.ageYears === age}
              minHeight={84}
              disabled={disabled}
              onPress={() => onAge(age)}
              testID={`age-${age}`}
            />
          ))}
        </View>
        {errors.ageYears ? (
          <Text
            variant="caption"
            color={colors.destructive}
            accessibilityRole="alert"
            testID="age-error"
          >
            {errors.ageYears}
          </Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="caption" color={colors.mutedForeground}>
          {childEditorCopy.genderLabel}
        </Text>
        <View style={styles.row} accessibilityRole="radiogroup">
          {genderOrder.map((gender) => (
            <OptionCell
              key={gender}
              label={genderLabels[gender]}
              accessibilityLabel={genderLabels[gender]}
              selected={values.gender === gender}
              disabled={disabled}
              onPress={() => onGender(gender)}
              testID={`gender-${gender}`}
            />
          ))}
        </View>
        {errors.gender ? (
          <Text
            variant="caption"
            color={colors.destructive}
            accessibilityRole="alert"
            testID="gender-error"
          >
            {errors.gender}
          </Text>
        ) : null}
        <Text variant="caption" color={colors.mutedForeground}>
          {childEditorCopy.genderHelper}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
  },
  row: { flexDirection: "row", gap: spacing.sm },
});
