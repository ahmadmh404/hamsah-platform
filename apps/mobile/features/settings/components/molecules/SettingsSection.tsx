import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";

export function SettingsSection({
  title,
  children,
  testID,
}: {
  readonly title: string;
  readonly children: ReactNode;
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      style={[styles.section, { borderBottomColor: colors.border }]}
      testID={testID}
    >
      <Text
        variant="caption"
        color={colors.mutedForeground}
        accessibilityRole="header"
      >
        {title}
      </Text>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    gap: spacing.sm,
  },
  body: { gap: spacing.sm },
});
