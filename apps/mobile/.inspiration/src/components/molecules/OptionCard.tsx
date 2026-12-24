import React, { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "../atoms/AppText";
import { Icon } from "../atoms/Icon";

export type OptionKind = "radio" | "checkbox";

export interface OptionCardProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly kind?: OptionKind;
  /** Tall cards (72) for the single question; regular (56) for lists of answers. */
  readonly tall?: boolean;
  readonly testID?: string;
}

/** Selected state is never color alone: thicker border, tinted fill and a check mark. */
export const OptionCard: React.FC<OptionCardProps> = ({
  label,
  selected,
  onPress,
  kind = "radio",
  tall = false,
  testID,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole={kind === "radio" ? "radio" : "checkbox"}
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.base,
        tall ? styles.tall : styles.regular,
        selected ? styles.selected : styles.idle,
        pressed && !selected && styles.pressed,
      ]}
    >
      <View style={styles.label}>
        <AppText
          variant={tall ? "bodyLg" : "body"}
          tone={selected ? "onSecondary" : "default"}
        >
          {label}
        </AppText>
      </View>
      {selected ? (
        <Icon
          name={kind === "radio" ? "check-circle" : "check-box"}
          tone="primary"
        />
      ) : null}
    </Pressable>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      width: "100%",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.control,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    tall: { minHeight: 72 },
    regular: { minHeight: 56 },
    idle: {
      backgroundColor: palette.surface,
      borderWidth: 1.5,
      borderColor: palette.input,
    },
    selected: {
      backgroundColor: palette.secondary,
      borderWidth: 2,
      borderColor: palette.primary,
    },
    pressed: { backgroundColor: palette.muted },
    label: { flex: 1 },
  });

export default OptionCard;
