import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { fetchSafety } from "@/features/safety/api";
import { SituationScreen } from "./SituationScreen";
import type { SituationLoader } from "../types";

function parseConversationId(
  value: string | string[] | undefined,
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

/**
 * Thin route adapter: binds the Clerk token and the route param to the
 * situation screen. No feature UI or behavior lives here.
 */
export default function SituationRouteScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const conversationId = parseConversationId(params.id);
  const router = useRouter();
  const { getToken } = useAuth();

  const loader = useMemo<SituationLoader>(
    () => (id: string) => fetchSafety(getToken, id),
    [getToken],
  );

  const onGoHome = useCallback(() => {
    router.replace("/(parent)/home");
  }, [router]);

  if (!conversationId) return null;

  return (
    <SituationScreen
      conversationId={conversationId}
      loader={loader}
      onGoHome={onGoHome}
    />
  );
}
