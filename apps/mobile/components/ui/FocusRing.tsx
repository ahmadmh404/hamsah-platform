import type { PropsWithChildren } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";

export type FocusRingProps = PropsWithChildren<
  ViewProps & { visible: boolean }
>;

export function FocusRing({
  visible,
  style,
  children,
  ...props
}: FocusRingProps) {
  const { colors } = useHamsahTheme();
  return (
    <View
      {...props}
      style={[
        styles.base,
        visible && { borderColor: colors.ring, borderWidth: 2 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderColor: "transparent", borderWidth: 2, padding: spacing.xxs },
});
