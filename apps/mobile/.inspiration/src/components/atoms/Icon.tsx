import React from "react";
import { I18nManager, StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";

export type IconName =
  | "help-outline"
  | "settings"
  | "add"
  | "chevron-right"
  | "chevron-left"
  | "info-outline"
  | "edit"
  | "check-circle"
  | "check-box"
  | "expand-more"
  | "expand-less"
  | "arrow-back"
  | "support-agent"
  | "offline-pin"
  | "play-arrow"
  | "pause"
  | "lock"
  | "bedtime"
  | "info"
  | "hourglass-top"
  | "call"
  | "open-in-new"
  | "edit-note"
  | "close"
  | "hourglass-empty";

export interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly muted?: boolean;
  /** Overrides `muted` when set. */
  readonly tone?: "muted" | "default" | "primary" | "onPrimary";
  /** Mirror in RTL. True for directional icons (chevrons, arrows), never for symbols. */
  readonly directional?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 22,
  muted = true,
  tone,
  directional = false,
}) => {
  const { palette } = useTheme();
  const flip = directional && I18nManager.isRTL;
  const resolved = tone ?? (muted ? "muted" : "default");
  const iconColor =
    resolved === "onPrimary"
      ? palette.onPrimary
      : resolved === "primary"
        ? palette.primary
        : resolved === "muted"
          ? palette.onMuted
          : palette.onSurface;
  return (
    <View
      style={flip ? styles.flipped : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <MaterialIcons name={name} size={size} color={iconColor} />
    </View>
  );
};

const styles = StyleSheet.create({
  flipped: { transform: [{ scaleX: -1 }] },
});

export default Icon;
