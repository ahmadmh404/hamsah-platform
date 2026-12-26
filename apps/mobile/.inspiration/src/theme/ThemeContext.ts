import { createContext } from "react";
import { palettes, type Palette, type ThemeMode } from "./theme";

export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly palette: Palette;
}

export const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  palette: palettes.light,
});
