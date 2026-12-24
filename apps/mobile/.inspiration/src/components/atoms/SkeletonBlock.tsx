import React, { useMemo } from "react";
import { StyleSheet, View, type DimensionValue } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { radii, type Palette } from "../../theme/theme";

export interface SkeletonBlockProps {
  readonly width: DimensionValue;
  readonly height: number;
  readonly pill?: boolean;
}

/** Static placeholder. Calm by design: no pulsing or shimmer. */
export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  width,
  height,
  pill = false,
}) => {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View
      style={[
        styles.base,
        { width, height, borderRadius: pill ? radii.full : radii.control },
      ]}
    />
  );
};

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    base: { backgroundColor: palette.muted },
  });

export default SkeletonBlock;
