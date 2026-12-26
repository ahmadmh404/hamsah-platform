import React from "react";
import { Text, type TextProps } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { typography, type Palette, type TextVariant } from "../../theme/theme";

export type AppTextTone =
  | "default"
  | "muted"
  | "primary"
  | "onPrimary"
  | "onSecondary"
  | "destructive"
  | "onDestructive";

export interface AppTextProps extends Pick<
  TextProps,
  | "numberOfLines"
  | "accessibilityRole"
  | "accessibilityLiveRegion"
  | "testID"
  | "nativeID"
> {
  readonly variant?: TextVariant;
  readonly tone?: AppTextTone;
  readonly children: React.ReactNode;
}

const toneColor = (palette: Palette, tone: AppTextTone): string => {
  switch (tone) {
    case "muted":
      return palette.onMuted;
    case "primary":
      return palette.primary;
    case "onPrimary":
      return palette.onPrimary;
    case "onSecondary":
      return palette.onSecondary;
    case "destructive":
      return palette.destructive;
    case "onDestructive":
      return palette.onDestructive;
    default:
      return palette.onSurface;
  }
};

export const AppText: React.FC<AppTextProps> = ({
  variant = "body",
  tone = "default",
  children,
  ...rest
}) => {
  const { palette } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: toneColor(palette, tone), textAlign: "auto" },
      ]}
    >
      {children}
    </Text>
  );
};

export default AppText;
