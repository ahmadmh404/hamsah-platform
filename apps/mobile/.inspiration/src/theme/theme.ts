import { Platform, type TextStyle, type ViewStyle } from "react-native";

const lightPalette = {
  background: "#FBF6EE",
  onBackground: "#2E2A26",
  surface: "#FFFDF9",
  onSurface: "#2E2A26",
  primary: "#3F6E5C",
  onPrimary: "#FFFFFF",
  secondary: "#F1E4D0",
  onSecondary: "#4A3F33",
  accent: "#F3D9C4",
  onAccent: "#5A3A22",
  muted: "#EFE7DA",
  onMuted: "#6B6258",
  destructive: "#B3472F",
  onDestructive: "#FFFFFF",
  border: "#E3D8C6",
  input: "#8A7F6B",
  ring: "#3F6E5C",
  shadow: "#2E2A26",
} as const;

export type Palette = { readonly [K in keyof typeof lightPalette]: string };

const darkPalette: Palette = {
  background: "#1B1A17",
  onBackground: "#F1EADF",
  surface: "#25231F",
  onSurface: "#F1EADF",
  primary: "#8FC3AC",
  onPrimary: "#12231C",
  secondary: "#332E27",
  onSecondary: "#EADFCC",
  accent: "#3B2F27",
  onAccent: "#F4D9BF",
  muted: "#2D2A25",
  onMuted: "#B5AA9B",
  destructive: "#E8806A",
  onDestructive: "#2A0F08",
  border: "#3A362F",
  input: "#867E6D",
  ring: "#8FC3AC",
  shadow: "#000000",
};

export type ThemeMode = "light" | "dark";
export const palettes: Readonly<Record<ThemeMode, Palette>> = {
  light: lightPalette,
  dark: darkPalette,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  gutter: 16,
} as const;

export const radii = {
  control: 12,
  base: 16,
  card: 20,
  drawer: 24,
  full: 9999,
} as const;

export const layout = {
  maxContentWidth: 640,
  minTapTarget: 48,
  primaryButtonHeight: 56,
} as const;

export const fontFamilies = {
  displayBold: "BalooBhaijaan2_700Bold",
  body: "IBMPlexSansArabic_400Regular",
  bodyMedium: "IBMPlexSansArabic_500Medium",
  semiBold: "IBMPlexSansArabic_600SemiBold",
} as const;

export type TextVariant =
  | "displayLg"
  | "displayMd"
  | "heading"
  | "bodyLg"
  | "body"
  | "caption"
  | "button";

/** Arabic: never letterSpacing, never italic, never uppercase. */
export const typography: Readonly<Record<TextVariant, TextStyle>> = {
  displayLg: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 32,
    lineHeight: 48,
  },
  displayMd: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 28,
    lineHeight: 43,
  },
  heading: { fontFamily: fontFamilies.semiBold, fontSize: 22, lineHeight: 37 },
  bodyLg: { fontFamily: fontFamilies.body, fontSize: 19, lineHeight: 37 },
  body: { fontFamily: fontFamilies.body, fontSize: 17, lineHeight: 32 },
  caption: { fontFamily: fontFamilies.body, fontSize: 15, lineHeight: 27 },
  button: { fontFamily: fontFamilies.semiBold, fontSize: 17, lineHeight: 26 },
};

export const motion = {
  stateChangeMs: 300,
  surfaceEnterMs: 300,
  surfaceExitMs: 250,
} as const;

/** Soft diffused shadow in light mode; dark mode relies on borders only. */
export const createCardShadow = (
  palette: Palette,
  mode: ThemeMode,
): ViewStyle => {
  if (mode === "dark") return {};
  return (
    Platform.select<ViewStyle>({
      ios: {
        shadowColor: palette.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
      },
      android: { elevation: 3, shadowColor: palette.shadow },
      default: {},
    }) ?? {}
  );
};
