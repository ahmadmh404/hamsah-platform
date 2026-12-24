import type { PropsWithChildren } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii, shape, spacing } from "@/design/tokens";

export type CardProps = PropsWithChildren<
  ViewProps & { elevated?: boolean; padded?: boolean; interactive?: boolean }
>;

export function Card({
  elevated = false,
  padded = true,
  interactive = false,
  style,
  children,
  ...props
}: CardProps) {
  const { colors, scheme } = useHamsahTheme();
  return (
    <View
      {...props}
      style={[
        styles.card,
        padded && styles.padded,
        {
          backgroundColor: colors.card,
          borderColor: interactive ? colors.input : colors.border,
          ...(interactive ? { borderWidth: 1 } : {}),
          ...(elevated && scheme === "light" ? shape.lightCardShadow : {}),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.card, borderWidth: StyleSheet.hairlineWidth },
  padded: { padding: spacing.md, gap: spacing.xs },
});
