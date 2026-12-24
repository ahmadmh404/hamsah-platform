import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Card } from "../atoms/Card";
import { OptionCard, type OptionKind } from "../molecules/OptionCard";

export interface ChoiceOption<T extends string> {
  readonly id: T;
  readonly label: string;
  /** An exclusive answer («لا شيء من هذا») sits below a divider. */
  readonly exclusive?: boolean;
}

export interface ChoiceStepProps<T extends string> {
  readonly question: string;
  readonly options: readonly ChoiceOption<T>[];
  readonly selected: readonly T[];
  readonly onSelect: (id: T) => void;
  readonly kind: OptionKind;
  readonly hint?: string;
  /** Small line above the question, e.g. «النوم · 4 سنوات» on step 2. */
  readonly eyebrow?: string;
  /** Extra header content, e.g. the age chip on step 1. */
  readonly headerExtra?: React.ReactNode;
  readonly validationError?: string | null;
  readonly tall?: boolean;
  readonly testID?: string;
}

/** One question, a list of option cards. Used by steps 1 to 4. */
export const ChoiceStep = <T extends string>({
  question,
  options,
  selected,
  onSelect,
  kind,
  hint,
  eyebrow,
  headerExtra,
  validationError,
  tall = false,
  testID,
}: ChoiceStepProps<T>): React.JSX.Element => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Card testID={testID}>
      <View style={styles.header}>
        {eyebrow ? (
          <AppText variant="caption" tone="muted">
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="heading" accessibilityRole="header">
          {question}
        </AppText>
        {hint ? (
          <AppText variant="caption" tone="muted">
            {hint}
          </AppText>
        ) : null}
        {headerExtra}
      </View>
      <View
        style={styles.options}
        accessibilityRole={kind === "radio" ? "radiogroup" : undefined}
      >
        {options.map((option) => (
          <View
            key={option.id}
            style={option.exclusive ? styles.exclusive : undefined}
          >
            <OptionCard
              label={option.label}
              kind={kind}
              tall={tall}
              selected={selected.includes(option.id)}
              onPress={() => onSelect(option.id)}
              testID={`option-${option.id}`}
            />
          </View>
        ))}
      </View>
      {validationError ? (
        <AppText
          variant="caption"
          tone="destructive"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="validation-error"
        >
          {validationError}
        </AppText>
      ) : null}
    </Card>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    header: { gap: spacing.sm },
    options: { gap: spacing.sm },
    exclusive: {
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: spacing.sm,
      marginTop: spacing.xs,
    },
  });

export default ChoiceStep;
