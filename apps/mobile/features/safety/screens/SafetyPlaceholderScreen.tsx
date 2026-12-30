import { StyleSheet } from "react-native";
import { Screen } from "@/components/ui";
import { safetyPlaceholderCopy } from "@/features/intake/data/copy";
import { StateMessageCard } from "@/features/intake/components/organisms/IntakeSkeletons";

export interface SafetyPlaceholderScreenProps {
  readonly onReturnHome: () => void;
}

/**
 * Placeholder safety screen: the calm «جاري فحص السلامة» state feature 7 lands
 * on. Feature 8 replaces this with the real safety screening outcome.
 */
export function SafetyPlaceholderScreen({
  onReturnHome,
}: SafetyPlaceholderScreenProps) {
  return (
    <Screen testID="safety-placeholder" contentContainerStyle={styles.center}>
      <StateMessageCard
        testID="safety-placeholder-card"
        title={safetyPlaceholderCopy.title}
        body={safetyPlaceholderCopy.body}
        actionLabel={safetyPlaceholderCopy.backHome}
        onAction={onReturnHome}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center" },
});
