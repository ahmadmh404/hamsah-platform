import type { PropsWithChildren } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useHamsahTheme } from "@/design/theme";
import { safeAreaEdges, shape, spacing } from "@/design/tokens";

export type ScreenProps = PropsWithChildren<
  ViewProps & {
    scroll?: boolean;
    contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
  }
>;

export function Screen({
  scroll = true,
  style,
  contentContainerStyle,
  children,
  ...props
}: ScreenProps) {
  const { colors } = useHamsahTheme();
  const content = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, contentContainerStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView
      {...props}
      edges={[...safeAreaEdges]}
      style={[styles.screen, { backgroundColor: colors.background }, style]}
    >
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  content: {
    width: "100%",
    maxWidth: shape.maxContentWidth,
    alignSelf: "center",
    paddingStart: shape.pageGutter,
    paddingEnd: shape.pageGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
});
