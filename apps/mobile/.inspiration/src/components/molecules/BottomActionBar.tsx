import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { homeStrings } from "../../data/mockData";
import { useTheme } from "../../hooks/useTheme";
import { spacing, type Palette } from "../../theme/theme";
import { Button } from "../atoms/Button";

export interface BottomActionBarProps {
  readonly disabled: boolean;
  readonly onPress: () => void;
}

export const BottomActionBar: React.FC<BottomActionBarProps> = ({
  disabled,
  onPress,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.bar}>
      <Button
        label={homeStrings.newSituation}
        fullWidth
        disabled={disabled}
        onPress={onPress}
        testID="new-situation-button"
      />
    </View>
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    bar: {
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
      backgroundColor: palette.background,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
  });

export default BottomActionBar;
