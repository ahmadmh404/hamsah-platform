import { StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useHamsahTheme } from "@/design/theme";
import { radii } from "@/design/tokens";

/** Small round icon badge used by the support cards. */
export function SafetyBadge({
  name,
  testID,
}: {
  readonly name: "info-outline" | "edit-note";
  readonly testID?: string;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.badge, { backgroundColor: colors.muted }]}
    >
      <MaterialIcons name={name} size={26} color={colors.primary} />
    </View>
  );
}

/** Calm placeholder block for the loading skeleton. */
export function SafetySkeletonBlock({
  width,
  height,
  pill = false,
}: {
  readonly width: number | `${number}%`;
  readonly height: number;
  readonly pill?: boolean;
}) {
  const { colors } = useHamsahTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width,
        height,
        borderRadius: pill ? radii.pill : radii.control,
        backgroundColor: colors.muted,
      }}
    />
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
