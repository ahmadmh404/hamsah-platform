import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { shape, spacing } from "@/design/tokens";
import type { SafetyResource } from "../../types";
import { safetyCopy } from "../../data/copy";

/** One verified support resource row: label, contact type, open action. */
export function ResourceRow({
  resource,
  onPress,
  showDivider,
}: {
  readonly resource: SafetyResource;
  readonly onPress: (resource: SafetyResource) => void;
  readonly showDivider: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <Pressable
      onPress={() => onPress(resource)}
      accessibilityRole="button"
      accessibilityLabel={`${resource.label}، ${resource.contactType === "phone" ? safetyCopy.call : safetyCopy.open}`}
      testID={`resource-${resource.id}`}
      style={({ pressed }) => [
        styles.row,
        showDivider && {
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
        },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={styles.texts}>
        <Text variant="body">{resource.label}</Text>
        <Text variant="caption" color={colors.mutedForeground}>
          {resource.value}
        </Text>
      </View>
      <Text variant="caption" color={colors.primary}>
        {resource.contactType === "phone" ? safetyCopy.call : safetyCopy.open}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: shape.touchTarget,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  texts: { flex: 1, gap: spacing.xxs },
});
