import { useCallback, useMemo } from "react";
import { Linking } from "react-native";
import { useAuth } from "@clerk/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { fetchSafety } from "../api";
import { SafetyScreen } from "./SafetyScreen";
import type { SafetyLoader, SafetyResource } from "../types";

function parseConversationId(
  value: string | string[] | undefined,
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

/**
 * Thin route adapter: binds the Clerk token and the route param to the safety
 * screen. No feature UI or behavior lives here.
 */
export default function SafetyRouteScreen() {
  const params = useLocalSearchParams<{ conversationId?: string }>();
  const conversationId = parseConversationId(params.conversationId);
  const router = useRouter();
  const { getToken } = useAuth();

  const loader = useMemo<SafetyLoader>(
    () => (id: string) => fetchSafety(getToken, id),
    [getToken],
  );

  const onGoHome = useCallback(() => {
    router.replace("/(parent)/home");
  }, [router]);

  const onEditAnswers = useCallback(
    (childId: string) => {
      router.replace({
        pathname: "/(parent)/intake",
        params: { childId },
      });
    },
    [router],
  );

  const onOpenResource = useCallback((resource: SafetyResource) => {
    const value = resource.value.trim();
    if (resource.contactType === "phone") {
      const cleaned = value.replace(/[^0-9+]/g, "");
      if (cleaned.length > 0) void Linking.openURL(`tel:${cleaned}`);
      return;
    }
    const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    void Linking.openURL(url);
  }, []);

  if (!conversationId) return null;

  return (
    <SafetyScreen
      conversationId={conversationId}
      loader={loader}
      onEditAnswers={onEditAnswers}
      onGoHome={onGoHome}
      onOpenResource={onOpenResource}
    />
  );
}
