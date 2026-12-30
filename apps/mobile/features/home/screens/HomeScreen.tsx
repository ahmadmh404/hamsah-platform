import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/request";
import { fetchChildren, fetchHome } from "../api";
import { useHomeScreen, useHomeSelection } from "../hooks/use-home-screen";
import { resolveSelectedChild } from "../lib/view-model";
import { HomeScreenView } from "../components/organisms/HomeScreenView";

export default function HomeScreen() {
  const { isSignedIn, isLoaded, getToken, userId } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const selection = useHomeSelection();

  const signedIn = isLoaded && Boolean(isSignedIn);
  const sessionKey = userId ?? "signed-out";
  const previousSession = useRef<string | null>(sessionKey);

  const childrenQuery = useQuery({
    queryKey: ["children", sessionKey],
    queryFn: () => fetchChildren(getToken),
    enabled: signedIn,
  });

  const children = childrenQuery.data?.items;
  const selectedChild = children
    ? resolveSelectedChild(children, selection.selectedChildId)
    : undefined;

  const homeQuery = useQuery({
    queryKey: ["home", sessionKey, selectedChild?.childId ?? null],
    queryFn: () => fetchHome(getToken, selectedChild?.childId),
    enabled: signedIn && Boolean(selectedChild),
  });

  const state = useHomeScreen({
    children,
    childrenFailed: childrenQuery.isError,
    home: homeQuery.data,
    homeFailed: homeQuery.isError,
    selectedChildId: selection.selectedChildId,
    snoozedCheckInIds: selection.snoozedCheckInIds,
  });

  const unauthorized = [childrenQuery.error, homeQuery.error].some(
    (error) => error instanceof ApiError && error.code === "unauthenticated",
  );

  const { reset, snoozeCheckIn, setSelectedChildId } = selection;

  // Sign-out and account changes clear all in-memory Home state and cached
  // parent data so nothing from the previous session can be shown.
  useEffect(() => {
    const sessionChanged = previousSession.current !== sessionKey;
    previousSession.current = sessionKey;
    if (signedIn && !sessionChanged) return;
    reset();
    queryClient.removeQueries({ queryKey: ["children"] });
    queryClient.removeQueries({ queryKey: ["home"] });
    queryClient.removeQueries({ queryKey: ["settings"] });
    queryClient.removeQueries({ queryKey: ["gate"] });
  }, [signedIn, sessionKey, queryClient, reset]);

  useEffect(() => {
    if (!unauthorized) return;
    void queryClient.invalidateQueries({ queryKey: ["children", sessionKey] });
  }, [unauthorized, queryClient, sessionKey]);

  if (!isLoaded || !isSignedIn || unauthorized) return null;

  return (
    <HomeScreenView
      state={state}
      onSelectChild={setSelectedChildId}
      onSnoozeCheckIn={snoozeCheckIn}
      onRetryChildren={() => void childrenQuery.refetch()}
      onRetryHome={() => void homeQuery.refetch()}
      onAddChild={() => router.push("/(parent)/child-editor")}
      onOpenSettings={() => router.push("/(parent)/settings")}
      onStartIntake={
        selectedChild
          ? () =>
              router.push({
                pathname: "/(parent)/intake",
                params: { childId: selectedChild.childId },
              })
          : undefined
      }
    />
  );
}
