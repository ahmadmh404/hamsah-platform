import React, { useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { layout, radii, spacing, type Palette } from "../../theme/theme";
import { AppText } from "./AppText";
import { Icon, type IconName } from "./Icon";

export interface ChipProps {
  readonly accessibilityLabel: string;
  readonly label?: string;
  readonly icon?: IconName;
  readonly selected?: boolean;
  readonly onPress?: () => void;
  readonly testID?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  icon,
  selected = false,
  accessibilityLabel,
  onPress,
  testID,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : icon ? styles.iconOnly : styles.idle,
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Icon name={icon} size={20} /> : null}
      {label ? (
        <AppText
          variant={selected ? "button" : "body"}
          tone={selected ? "onSecondary" : "default"}
          numberOfLines={1}
        >
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      minHeight: layout.minTapTarget,
      minWidth: layout.minTapTarget,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.full,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    selected: {
      backgroundColor: palette.secondary,
      borderWidth: 2,
      borderColor: palette.primary,
    },
    idle: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.input,
    },
    iconOnly: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: palette.input,
    },
    pressed: { backgroundColor: palette.muted },
  });

export default Chip;
