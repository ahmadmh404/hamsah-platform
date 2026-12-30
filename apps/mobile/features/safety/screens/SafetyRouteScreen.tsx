import { useCallback } from "react";
import { useRouter } from "expo-router";
import { SafetyPlaceholderScreen } from "../screens/SafetyPlaceholderScreen";

/** Route screen: safety placeholder reached after a successful submit. */
export default function SafetyRouteScreen() {
  const router = useRouter();
  const returnHome = useCallback(() => {
    router.replace("/(parent)/home");
  }, [router]);
  return <SafetyPlaceholderScreen onReturnHome={returnHome} />;
}
