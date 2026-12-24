import type { PropsWithChildren } from "react";
import {
  Text as NativeText,
  type TextProps,
  StyleSheet,
  type TextStyle,
} from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { typography } from "@/design/tokens";

export type TextVariant = keyof typeof typography;

export type HamsahTextProps = PropsWithChildren<
  TextProps & {
    variant?: TextVariant;
    color?: string;
    align?: "start" | "center" | "end" | "auto";
    writingDirection?: "rtl" | "ltr";
    maxFontSizeMultiplier?: number;
  }
>;

export function Text({
  variant = "body",
  color,
  align = "start",
  writingDirection = "rtl",
  maxFontSizeMultiplier = 2,
  style,
  children,
  ...props
}: HamsahTextProps) {
  const { colors } = useHamsahTheme();
  return (
    <NativeText
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        styles.base,
        typography[variant],
        {
          color: color ?? colors.foreground,
          textAlign:
            align === "start"
              ? "right"
              : align === "end"
                ? "left"
                : (align as TextStyle["textAlign"]),
          writingDirection,
        },
        style,
      ]}
    >
      {children}
    </NativeText>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: true,
    textAlignVertical: "center",
  },
});
