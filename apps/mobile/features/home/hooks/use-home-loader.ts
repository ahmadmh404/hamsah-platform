import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ChildSummary, IntakeDraftPayload } from "@hamsa/contracts";
import { ApiError, type ClerkTokenGetter } from "@/lib/api/request";
import { fetchIntakeDraft } from "@/features/intake/api";
import { fetchChildren, fetchHome } from "../api";
import { buildHomeState, resolveSelectedChild } from "../lib/view-model";
import type { HomeLoadState } from "../types";

export interface UseHomeLoaderOptions {
  readonly signedIn: boolean;
  readonly sessionKey: string;
  readonly getToken: ClerkTokenGetter;
  readonly selectedChildId: string | null;
  readonly snoozedCheckInIds: ReadonlySet<string>;
}

export interface UseHomeLoaderResult {
  /** The Home load state: loading, first run, per-query errors, or ready. */
  readonly state: HomeLoadState;
  readonly selectedChild: ChildSummary | undefined;
  /** The saved draft payload for the selected child, or null when there is none. */
  readonly draft: IntakeDraftPayload | null;
  /** True when a query failed because the session is no longer valid. */
  readonly unauthorized: boolean;
  readonly retryChildren: () => void;
  readonly retryHome: () => void;
}

/**
 * Loads the children list and the selected child's Home through the query
 * cache. The screen renders the returned state; retry re-runs the matching
 * query. The cache keys stay stable so other features can invalidate them.
 */
export function useHomeLoader({
  signedIn,
  sessionKey,
  getToken,
  selectedChildId,
  snoozedCheckInIds,
}: UseHomeLoaderOptions): UseHomeLoaderResult {
  const childrenQuery = useQuery({
    queryKey: ["children", sessionKey],
    queryFn: () => fetchChildren(getToken),
    enabled: signedIn,
  });

  const children = childrenQuery.data?.items;
  const selectedChild = children
    ? resolveSelectedChild(children, selectedChildId)
    : undefined;

  const homeQuery = useQuery({
    queryKey: ["home", sessionKey, selectedChild?.childId ?? null],
    queryFn: () => fetchHome(getToken, selectedChild?.childId),
    enabled: signedIn && Boolean(selectedChild),
  });

  // A saved draft is one clickable row on Home. It is read through the
  // existing intake draft endpoint, never added to the Home aggregate.
  const draftQuery = useQuery({
    queryKey: ["intake-draft", sessionKey, selectedChild?.childId ?? null],
    queryFn: async (): Promise<IntakeDraftPayload | null> =>
      (await fetchIntakeDraft(getToken, selectedChild?.childId ?? "")).draft,
    enabled: signedIn && Boolean(selectedChild),
  });

  const draft = draftQuery.data ?? null;
  const state = buildHomeState({
    children,
    childrenFailed: childrenQuery.isError,
    home: homeQuery.data,
    homeFailed: homeQuery.isError,
    selectedChildId,
    snoozedCheckInIds,
    hasDraft: draft !== null,
  });

  const retryChildren = useCallback(() => {
    void childrenQuery.refetch();
  }, [childrenQuery]);
  const retryHome = useCallback(() => {
    void homeQuery.refetch();
  }, [homeQuery]);

  const unauthorized = [
    childrenQuery.error,
    homeQuery.error,
    draftQuery.error,
  ].some(
    (error) => error instanceof ApiError && error.code === "unauthenticated",
  );

  return {
    state,
    selectedChild,
    draft,
    unauthorized,
    retryChildren,
    retryHome,
  };
}
