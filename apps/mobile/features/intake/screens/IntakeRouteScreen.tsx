import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Screen } from "@/components/ui";
import { fetchChildren } from "@/features/home/api";
import {
  deleteIntakeDraft,
  fetchIntakeDraft,
  saveIntakeDraft,
  submitIntake,
} from "../api";
import type { IntakeGateway } from "../types";
import { IntakeLoadingView } from "../components/organisms/IntakeSkeletons";
import { IntakeScreen } from "./IntakeScreen";

function parseChildId(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

function parseFlag(value: string | string[] | undefined): boolean {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "1" || raw === "true";
}

const missingChildGateway: IntakeGateway = {
  loadDraft: async () => null,
  saveDraft: async () => undefined,
  deleteDraft: async () => undefined,
  submit: async () => {
    throw new Error("Intake route has no child");
  },
};

/** Step skeleton shown while the children list is cold. */
function ChildLoading() {
  return (
    <Screen
      testID="intake-child-loading"
      scroll={false}
      contentContainerStyle={stylesLoading}
    >
      <IntakeLoadingView />
    </Screen>
  );
}

const stylesLoading = { flex: 1, gap: 0, paddingBottom: 0 } as const;

/**
 * Route screen: resolves the selected child from the children query cache,
 * fetching `GET /api/children` when the cache is cold, and binds the intake
 * API client to the child and the Clerk token.
 */
export default function IntakeRouteScreen() {
  const params = useLocalSearchParams<{
    childId?: string;
    fresh?: string;
    resume?: string;
  }>();
  const childId = parseChildId(params.childId);
  const fresh = parseFlag(params.fresh);
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken, userId } = useAuth();
  const signedIn = isLoaded && Boolean(isSignedIn);
  const sessionKey = userId ?? "signed-out";

  const childrenQuery = useQuery({
    queryKey: ["children", sessionKey],
    queryFn: () => fetchChildren(getToken),
    enabled: signedIn,
  });

  const child = useMemo(() => {
    if (!childId) return null;
    return (
      childrenQuery.data?.items.find((item) => item.childId === childId) ?? null
    );
  }, [childrenQuery.data, childId]);

  const gateway = useMemo<IntakeGateway | null>(() => {
    if (!childId) return null;
    return {
      loadDraft: async () => (await fetchIntakeDraft(getToken, childId)).draft,
      saveDraft: async (payload) => {
        await saveIntakeDraft(getToken, childId, payload);
      },
      deleteDraft: async () => {
        await deleteIntakeDraft(getToken, childId);
      },
      submit: async (request) => submitIntake(getToken, childId, request),
    };
  }, [childId, getToken]);

  const returnHome = useCallback(() => {
    router.replace("/(parent)/home");
  }, [router]);

  const onSubmitted = useCallback(
    (result: { readonly conversationId: string }) => {
      router.replace({
        pathname: "/(parent)/safety/[conversationId]",
        params: { conversationId: result.conversationId },
      });
    },
    [router],
  );

  if (!childId || !gateway) {
    return (
      <IntakeScreen
        child={null}
        gateway={missingChildGateway}
        onExit={returnHome}
        onSubmitted={onSubmitted}
        onReturnHome={returnHome}
      />
    );
  }

  if (!isLoaded || childrenQuery.isLoading || !childrenQuery.data) {
    return <ChildLoading />;
  }

  return (
    <IntakeScreen
      child={child}
      gateway={gateway}
      fresh={fresh}
      onExit={returnHome}
      onSubmitted={onSubmitted}
      onReturnHome={returnHome}
    />
  );
}
