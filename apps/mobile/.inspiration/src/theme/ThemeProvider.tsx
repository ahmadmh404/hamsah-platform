import React, { useMemo } from "react";
import { useColorScheme } from "react-native";
import { ThemeContext } from "./ThemeContext";
import { palettes, type ThemeMode } from "./theme";

export type ThemePreference = ThemeMode | "system";

export interface ThemeProviderProps {
  readonly preference?: ThemePreference;
  readonly children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  preference = "system",
  children,
}) => {
  const system = useColorScheme();
  const mode: ThemeMode =
    preference === "system"
      ? system === "dark"
        ? "dark"
        : "light"
      : preference;
  const value = useMemo(() => ({ mode, palette: palettes[mode] }), [mode]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export default ThemeProvider;
