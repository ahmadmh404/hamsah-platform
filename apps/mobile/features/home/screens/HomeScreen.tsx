import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useHomeLoader } from "../hooks/use-home-loader";
import { useHomeSelection } from "../hooks/use-home-screen";
import { useSelectedChild } from "../hooks/use-selected-child";
import { HomeScreenView } from "../components/organisms/HomeScreenView";

export default function HomeScreen() {
  const { isSignedIn, isLoaded, getToken, userId } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const selection = useHomeSelection();

  const signedIn = isLoaded && Boolean(isSignedIn);
  const sessionKey = userId ?? "signed-out";
  const previousSession = useRef<string | null>(sessionKey);

  // The selected child is persisted per user, so returning from the intake
  // or a situation, or reloading the app, lands on the same child.
  const selected = useSelectedChild(sessionKey, signedIn);

  const {
    state,
    selectedChild,
    draft,
    unauthorized,
    retryChildren,
    retryHome,
  } = useHomeLoader({
    signedIn,
    sessionKey,
    getToken,
    selectedChildId: selected.selectedChildId,
    snoozedCheckInIds: selection.snoozedCheckInIds,
  });

  const { reset, snoozeCheckIn } = selection;
  const { clearSession, setSelectedChildId } = selected;

  // Sign-out and account changes clear all in-memory Home state, the
  // persisted selection of the session being left, and cached parent data so
  // nothing from the previous session can be shown.
  useEffect(() => {
    const previous = previousSession.current;
    const sessionChanged = previous !== sessionKey;
    previousSession.current = sessionKey;
    if (signedIn && !sessionChanged) return;
    reset();
    // Clear the session being left, never the new signed-in one: the new
    // session loads its own selection in the effect above.
    if (sessionChanged && previous !== null) clearSession(previous);
    else if (!signedIn) clearSession(sessionKey);
    queryClient.removeQueries({ queryKey: ["children"] });
    queryClient.removeQueries({ queryKey: ["home"] });
    queryClient.removeQueries({ queryKey: ["settings"] });
    queryClient.removeQueries({ queryKey: ["gate"] });
  }, [signedIn, sessionKey, queryClient, reset, clearSession]);

  useEffect(() => {
    if (!unauthorized) return;
    void queryClient.invalidateQueries({ queryKey: ["children", sessionKey] });
  }, [unauthorized, queryClient, sessionKey]);

  // A stored id that no longer matches a loaded child (deleted child, stale
  // device state) is dropped so the fallback first child stays stable.
  useEffect(() => {
    if (!selected.ready || !selected.selectedChildId) return;
    if (state.type === "first_run") {
      setSelectedChildId(null);
      return;
    }
    if (
      state.type !== "ready" &&
      state.type !== "loading_home" &&
      state.type !== "home_error"
    )
      return;
    const stillExists = state.children.some(
      (child) => child.childId === selected.selectedChildId,
    );
    if (!stillExists) setSelectedChildId(null);
  }, [selected.ready, selected.selectedChildId, state, setSelectedChildId]);

  if (!isLoaded || !isSignedIn || unauthorized) return null;

  const startIntake = selectedChild
    ? () =>
        router.push({
          pathname: "/(parent)/intake",
          params: { childId: selectedChild.childId, fresh: "1" },
        })
    : undefined;

  const resumeDraft = selectedChild
    ? () =>
        router.push({
          pathname: "/(parent)/intake",
          params: { childId: selectedChild.childId, resume: "1" },
        })
    : undefined;

  const openSituation = (conversationId: string) =>
    router.push({
      pathname: "/(parent)/situation/[id]",
      params: { id: conversationId },
    });

  return (
    <HomeScreenView
      state={state}
      onSelectChild={setSelectedChildId}
      onSnoozeCheckIn={snoozeCheckIn}
      onRetryChildren={retryChildren}
      onRetryHome={retryHome}
      onAddChild={() => router.push("/(parent)/child-editor")}
      onOpenSettings={() => router.push("/(parent)/settings")}
      onOpenHelp={() => router.push("/(parent)/settings")}
      onStartIntake={startIntake}
      hasDraft={draft !== null}
      onResumeDraft={draft !== null ? resumeDraft : undefined}
      onOpenSituation={openSituation}
    />
  );
}
