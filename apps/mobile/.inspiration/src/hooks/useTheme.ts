import { useContext, useMemo } from "react";
import type { ViewStyle } from "react-native";
import { ThemeContext } from "../theme/ThemeContext";
import { createCardShadow, type Palette, type ThemeMode } from "../theme/theme";

export interface UseThemeResult {
  readonly mode: ThemeMode;
  readonly palette: Palette;
  readonly cardShadow: ViewStyle;
}

export const useTheme = (): UseThemeResult => {
  const { mode, palette } = useContext(ThemeContext);
  const cardShadow = useMemo(
    () => createCardShadow(palette, mode),
    [palette, mode],
  );
  return { mode, palette, cardShadow };
};
