import { homeConfig } from "../data/mockData";
import type { ChildSummary } from "../types/domain";
import type {
  ActiveSituation,
  ChildHome,
  CheckInReminder,
  HomeSnapshot,
  HomeViewState,
  RecentSituation,
} from "../types/home";

export type HomeLoadPhase = "loading" | "ready" | "failed";

export interface HomeViewModel {
  readonly viewState: HomeViewState;
  readonly children: readonly ChildSummary[];
  readonly selectedChild: ChildSummary | null;
  readonly showChildSwitcher: boolean;
  readonly canAddChild: boolean;
  readonly active: ActiveSituation | null;
  readonly checkIn: CheckInReminder | null;
  readonly recent: readonly RecentSituation[];
  readonly showStartCard: boolean;
  readonly showBottomCta: boolean;
  readonly bottomCtaDisabled: boolean;
}

const emptyChildHome: ChildHome = {
  activeSituation: null,
  checkIn: null,
  recent: [],
};

const BASE: Omit<HomeViewModel, "viewState"> = {
  children: [],
  selectedChild: null,
  showChildSwitcher: false,
  canAddChild: false,
  active: null,
  checkIn: null,
  recent: [],
  showStartCard: false,
  showBottomCta: true,
  bottomCtaDisabled: true,
};

/**
 * Pure mapping from load result to what Home renders.
 * Rules:
 * - failed load (nothing loaded): error card, no chips, CTA disabled
 * - children loaded but situations failed: error card + chips, CTA enabled
 * - no children: first-run card, no chips, no bottom CTA
 * - check-in present: shows even without an active card (edge: active already closed)
 * - no active, no check-in, no recent: empty start card; with recent: only the recent list
 */
export const buildHomeViewModel = (
  phase: HomeLoadPhase,
  snapshot: HomeSnapshot | null,
  selectedChildId: string | null,
  snoozedConversationIds: ReadonlySet<string>,
): HomeViewModel => {
  if (phase === "loading") return { ...BASE, viewState: "loading" };
  if (phase === "failed" || !snapshot) return { ...BASE, viewState: "error" };

  const { children, situations } = snapshot;
  if (children.length === 0) {
    return {
      ...BASE,
      viewState: "first_run",
      canAddChild: true,
      showBottomCta: false,
    };
  }

  const selectedChild =
    children.find(
      (c) => c.childId === (selectedChildId ?? snapshot.selectedChildId),
    ) ??
    children[0] ??
    null;
  const chips = {
    children,
    selectedChild,
    showChildSwitcher: true,
    canAddChild: children.length < homeConfig.maxChildren,
    bottomCtaDisabled: false,
  };

  if (situations === null || !selectedChild) {
    return { ...BASE, ...chips, viewState: "error" };
  }

  const home = situations[selectedChild.childId] ?? emptyChildHome;
  const checkIn =
    home.checkIn && !snoozedConversationIds.has(home.checkIn.conversationId)
      ? home.checkIn
      : null;
  const recent = home.recent.slice(0, homeConfig.maxRecentRows);
  const noContent = !home.activeSituation && !checkIn && recent.length === 0;

  const viewState: HomeViewState = checkIn
    ? "checkin_due"
    : home.activeSituation
      ? "default"
      : "no_active_situation";

  return {
    ...BASE,
    ...chips,
    viewState,
    active: home.activeSituation,
    checkIn,
    recent,
    showStartCard: noContent,
  };
};
