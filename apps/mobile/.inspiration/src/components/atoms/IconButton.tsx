import React, { useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { layout, radii, type Palette } from "../../theme/theme";
import { Icon, type IconName } from "./Icon";

export interface IconButtonProps {
  readonly icon: IconName;
  readonly accessibilityLabel: string;
  readonly onPress?: () => void;
  readonly directional?: boolean;
  /** `default` uses the main text color (back buttons); `muted` is for secondary actions. */
  readonly tone?: "muted" | "default";
  readonly testID?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  accessibilityLabel,
  onPress,
  directional = false,
  tone = "muted",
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
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <Icon name={icon} directional={directional} muted={tone === "muted"} />
    </Pressable>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: {
      width: layout.minTapTarget,
      height: layout.minTapTarget,
      borderRadius: radii.full,
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: { backgroundColor: palette.muted },
  });

export default IconButton;
