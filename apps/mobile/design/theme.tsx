import { createContext, useContext, type PropsWithChildren } from "react";
import { useColorScheme } from "react-native";
import { colorSchemes, type ColorScheme, type HamsahColors } from "./tokens";

const ThemeContext = createContext<ColorScheme>("light");

export function useHamsahTheme(): {
  scheme: ColorScheme;
  colors: HamsahColors;
} {
  const scheme = useContext(ThemeContext);
  return { scheme, colors: colorSchemes[scheme] };
}

export function HamsahThemeProvider({
  children,
  scheme,
}: PropsWithChildren<{ scheme?: ColorScheme }>) {
  const systemScheme = useColorScheme();
  const resolvedScheme = scheme ?? (systemScheme === "dark" ? "dark" : "light");
  return (
    <ThemeContext.Provider value={resolvedScheme}>
      {children}
    </ThemeContext.Provider>
  );
}
