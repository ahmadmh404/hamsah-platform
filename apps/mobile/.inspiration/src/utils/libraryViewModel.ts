import type { LibraryViewState, SituationRowData } from "../types/library";

export type LibraryLoadPhase = "loading" | "ready" | "failed";
export type LoadMoreStatus = "idle" | "loading" | "failed";

export interface LibraryViewModel {
  readonly viewState: LibraryViewState;
  readonly rows: readonly SituationRowData[];
  readonly showLoadMore: boolean;
  readonly loadMoreStatus: LoadMoreStatus;
  /** The bottom «موقف جديد» button is always available, even while loading or failed. */
  readonly canStartSituation: boolean;
}

/**
 * Pure mapping from loader state to what the Library renders.
 * - first load pending: skeleton; first load failed: error card (rows are never partially shown)
 * - loaded with zero rows: empty card
 * - a «load more» in flight keeps the existing rows and shows a busy button (loading_more)
 * - a failed «load more» keeps the rows and turns the button into a retry
 */
export const buildLibraryViewModel = (
  phase: LibraryLoadPhase,
  rows: readonly SituationRowData[],
  nextCursor: string | null,
  loadMoreStatus: LoadMoreStatus,
): LibraryViewModel => {
  const base = {
    rows,
    showLoadMore: false,
    loadMoreStatus,
    canStartSituation: true,
  } as const;
  if (phase === "loading")
    return { ...base, rows: [], loadMoreStatus: "idle", viewState: "loading" };
  if (phase === "failed")
    return { ...base, rows: [], loadMoreStatus: "idle", viewState: "error" };
  if (rows.length === 0) return { ...base, viewState: "empty" };
  return {
    ...base,
    showLoadMore: nextCursor !== null,
    viewState: loadMoreStatus === "loading" ? "loading_more" : "default",
  };
};

/** Appends a page and drops rows already shown (a retry or a shifted cursor can overlap). */
export const mergeRows = (
  existing: readonly SituationRowData[],
  incoming: readonly SituationRowData[],
): readonly SituationRowData[] => {
  const seen = new Set(existing.map((r) => r.conversationId));
  return [...existing, ...incoming.filter((r) => !seen.has(r.conversationId))];
};
