import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Card, Text } from "@/components/ui";
import { useHamsahTheme } from "@/design/theme";
import { spacing } from "@/design/tokens";
import { homeCopy } from "../../data/copy";

export function HomeSkeleton() {
  const { colors } = useHamsahTheme();
  return (
    <View
      accessibilityLabel={homeCopy.loading}
      accessibilityState={{ busy: true }}
      testID="home-loading"
    >
      <Card>
        <View style={styles.stack}>
          <ActivityIndicator color={colors.primary} />
          <Text>{homeCopy.loading}</Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { alignItems: "center", gap: spacing.xs },
});
