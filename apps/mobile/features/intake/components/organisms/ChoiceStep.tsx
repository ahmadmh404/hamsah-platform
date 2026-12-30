import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { OptionCard, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { radii, spacing } from "@/design/tokens";
import type { ChoiceOption } from "../../lib/view-model";

/** One question, a list of option cards. Used by steps 1 to 4. */
export function ChoiceStep<T extends string>({
  question,
  options,
  selected,
  onSelect,
  kind,
  hint,
  eyebrow,
  headerExtra,
  validationError,
  testID,
}: {
  readonly question: string;
  readonly options: readonly ChoiceOption<T>[];
  readonly selected: readonly T[];
  readonly onSelect: (id: T) => void;
  readonly kind: "radio" | "checkbox";
  readonly hint?: string;
  readonly eyebrow?: string;
  readonly headerExtra?: ReactNode;
  readonly validationError?: string | null;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      testID={testID}
    >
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
        {headerExtra}
      </View>
      <View
        style={styles.options}
        accessibilityRole={kind === "radio" ? "radiogroup" : undefined}
      >
        {options.map((option) => (
          <View
            key={option.id}
            style={
              option.exclusive
                ? [styles.exclusive, { borderTopColor: colors.border }]
                : undefined
            }
          >
            <OptionCard
              label={option.label}
              controlType={kind}
              selected={selected.includes(option.id)}
              onPress={() => onSelect(option.id)}
              testID={`option-${option.id}`}
            />
          </View>
        ))}
      </View>
      {validationError ? (
        <Text
          variant="caption"
          color={colors.destructive}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="validation-error"
        >
          {validationError}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.md,
  },
  header: { gap: spacing.sm },
  options: { gap: spacing.sm },
  exclusive: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
});
