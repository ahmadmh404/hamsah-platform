import { View, type ViewProps } from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii } from "@/design/tokens";

export type SkeletonWidth = number | `${number}%`;

export type SkeletonBlockProps = Omit<ViewProps, "children"> & {
  /** Fixed width in px or a percentage of the parent. Defaults to full width. */
  width?: SkeletonWidth;
  height: number;
  /** Fully rounded pill (labels, chips). Defaults to the control radius. */
  pill?: boolean;
  /** Card radius for large surfaces. */
  radius?: number;
};

/**
 * Static placeholder block for the calm loading skeletons. It has a muted
 * fill and no shimmer: motion is a preference, not a requirement for meaning.
 */
export function SkeletonBlock({
  width = "100%",
  height,
  pill = false,
  radius,
  style,
  ...props
}: SkeletonBlockProps) {
  const { colors } = useHamsahTheme();
  return (
    <View
      {...props}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: pill ? radii.pill : (radius ?? radii.control),
          backgroundColor: colors.muted,
        },
        style,
      ]}
    />
  );
}
