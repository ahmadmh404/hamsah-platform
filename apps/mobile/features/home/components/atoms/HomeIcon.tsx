import { MaterialIcons } from "@expo/vector-icons";
import { useHamsahTheme } from "@/design/theme";

export type HomeIconName = "settings" | "add" | "help" | "close";

/**
 * Material icon rendered through the Expo icon set, so the glyphs match the
 * inspiration design on native and web.
 */
export function HomeIcon({
  name,
  size = 22,
}: {
  readonly name: HomeIconName;
  readonly size?: number;
}) {
  const { colors } = useHamsahTheme();
  return (
    <MaterialIcons
      name={
        name === "settings"
          ? "settings"
          : name === "add"
            ? "add"
            : "help-outline"
      }
      size={size}
      color={colors.mutedForeground}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
