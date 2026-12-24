import React from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { spacing, radii } from "../theme/theme";
import { AppText } from "../components/atoms/AppText";

export interface ScenarioOption {
  readonly key: string;
  readonly label: string;
}

export interface ScenarioSwitcherProps {
  readonly options: readonly ScenarioOption[];
  readonly selected: string;
  readonly onSelect: (key: string) => void;
}

/** Development-only strip for flipping between screen states. Not part of the shipped UI. */
export const ScenarioSwitcher: React.FC<ScenarioSwitcherProps> = ({
  options,
  selected,
  onSelect,
}) => {
  const { palette } = useTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: palette.muted, borderBottomColor: palette.border },
      ]}
    >
      <FlatList
        horizontal
        data={options}
        keyExtractor={(option) => option.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onSelect(item.key)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: item.key === selected }}
            style={[
              styles.pill,
              {
                backgroundColor:
                  item.key === selected ? palette.primary : palette.surface,
              },
            ]}
          >
            <AppText
              variant="caption"
              tone={item.key === selected ? "onPrimary" : "default"}
            >
              {item.label}
            </AppText>
          </Pressable>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { borderBottomWidth: 1, paddingVertical: spacing.xs },
  content: { paddingHorizontal: spacing.md, gap: spacing.sm },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
});

export default ScenarioSwitcher;
