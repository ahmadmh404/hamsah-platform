import type { TextStyle, ViewStyle } from "react-native";

export const lightColors = {
  background: "#FBF6EE",
  foreground: "#2E2A26",
  card: "#FFFDF9",
  primary: "#3F6E5C",
  primaryForeground: "#FFFFFF",
  cardForeground: "#2E2A26",
  secondary: "#F1E4D0",
  secondaryForeground: "#4A3F33",
  accent: "#F3D9C4",
  accentForeground: "#5A3A22",
  muted: "#EFE7DA",
  mutedForeground: "#6B6258",
  destructive: "#B3472F",
  border: "#E3D8C6",
  input: "#8A7F6B",
  ring: "#3F6E5C",
} as const;

export const darkColors = {
  background: "#1B1A17",
  foreground: "#F1EADF",
  card: "#25231F",
  primary: "#8FC3AC",
  primaryForeground: "#12231C",
  cardForeground: "#F1EADF",
  secondary: "#332E27",
  secondaryForeground: "#EADFCC",
  accent: "#3B2F27",
  accentForeground: "#F4D9BF",
  muted: "#2D2A25",
  mutedForeground: "#B5AA9B",
  destructive: "#E8806A",
  border: "#3A362F",
  input: "#867E6D",
  ring: "#8FC3AC",
} as const;

export type HamsahColors = {
  [Key in keyof typeof lightColors]: string;
};
export type ColorScheme = "light" | "dark";
export const colorSchemes: Record<ColorScheme, HamsahColors> = {
  light: lightColors,
  dark: darkColors,
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  control: 12,
  card: 20,
  dialog: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontFamily: "BalooBhaijaan2_700Bold",
    fontSize: 36,
    lineHeight: 54,
    fontWeight: "700",
  },
  title: {
    fontFamily: "BalooBhaijaan2_700Bold",
    fontSize: 28,
    lineHeight: 43,
    fontWeight: "700",
  },
  heading: {
    fontFamily: "IBMPlexSansArabic_600SemiBold",
    fontSize: 22,
    lineHeight: 37,
    fontWeight: "600",
  },
  bodyLarge: {
    fontFamily: "IBMPlexSansArabic_400Regular",
    fontSize: 19,
    lineHeight: 37,
    fontWeight: "400",
  },
  body: {
    fontFamily: "IBMPlexSansArabic_400Regular",
    fontSize: 17,
    lineHeight: 32,
    fontWeight: "400",
  },
  caption: {
    fontFamily: "IBMPlexSansArabic_400Regular",
    fontSize: 15,
    lineHeight: 27,
    fontWeight: "400",
  },
  button: {
    fontFamily: "IBMPlexSansArabic_600SemiBold",
    fontSize: 17,
    lineHeight: 26,
    fontWeight: "600",
  },
} satisfies Record<string, TextStyle>;

export const safeAreaEdges = ["top", "bottom", "left", "right"] as const;

export const shape = {
  controlRadius: radii.control,
  cardRadius: radii.card,
  dialogRadius: radii.dialog,
  touchTarget: 48,
  optionCardMinHeight: 56,
  pageGutter: spacing.md,
  maxContentWidth: 640,
  lightCardShadow: {
    shadowColor: "#2E2A26",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 2,
  } satisfies ViewStyle,
} as const;
