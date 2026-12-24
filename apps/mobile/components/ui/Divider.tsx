import { StyleSheet, View, type ViewProps } from "react-native";
import { useHamsahTheme } from "@/design/theme";

export function Divider(props: ViewProps) {
  const { colors } = useHamsahTheme();
  return (
    <View
      {...props}
      accessible={false}
      style={[styles.divider, { backgroundColor: colors.border }, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  divider: { height: StyleSheet.hairlineWidth, width: "100%" },
});
