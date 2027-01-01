import type {
  ActiveSituation,
  ChildSummary,
  CheckInReminder,
  HomeResponse,
  RecentSituation,
} from "@hamsa/contracts";
import type { HomeLoadState, HomeVisibleContent } from "../types";

const MAX_RECENT_ROWS = 3;
const MAX_CHILDREN = 5;

export interface BuildHomeStateInput {
  readonly children: readonly ChildSummary[] | undefined;
  readonly childrenFailed: boolean;
  readonly home?: HomeResponse | undefined;
  readonly homeFailed: boolean;
  readonly selectedChildId: string | null;
  readonly snoozedCheckInIds: ReadonlySet<string>;
  /** True when the child has a saved draft waiting to be resumed. */
  readonly hasDraft?: boolean;
}

export function resolveSelectedChild(
  children: readonly ChildSummary[],
  selectedChildId: string | null,
): ChildSummary | undefined {
  return (
    children.find((child) => child.childId === selectedChildId) ?? children[0]
  );
}

export function canAddChild(children: readonly ChildSummary[]): boolean {
  return children.length < MAX_CHILDREN;
}

export function buildVisibleHome(
  home: HomeResponse,
  snoozedCheckInIds: ReadonlySet<string>,
  hasDraft = false,
): HomeVisibleContent {
  const checkIn: CheckInReminder | null =
    home.checkIn && !snoozedCheckInIds.has(home.checkIn.conversationId)
      ? home.checkIn
      : null;
  const recent: readonly RecentSituation[] = home.recent.slice(
    0,
    MAX_RECENT_ROWS,
  );
  const activeSituation: ActiveSituation | null = home.activeSituation;
  return {
    hasDraft,
    activeSituation,
    checkIn,
    recent,
    isEmpty: !hasDraft && !activeSituation && !checkIn && recent.length === 0,
  };
}

export function buildHomeState(input: BuildHomeStateInput): HomeLoadState {
  const { children, childrenFailed, home, homeFailed, selectedChildId } = input;

  if (!children && childrenFailed) return { type: "children_error" };
  if (!children) return { type: "loading" };
  if (children.length === 0) return { type: "first_run" };

  const selectedChild = resolveSelectedChild(children, selectedChildId);
  if (!selectedChild) return { type: "first_run" };
  if (!home && homeFailed)
    return { type: "home_error", children, selectedChild };
  if (!home || home.selectedChildId !== selectedChild.childId)
    // The query cache may still hold the previous child's aggregate while the
    // newly selected child's query is in flight; never render stale cards.
    return { type: "loading_home", children, selectedChild };

  return {
    type: "ready",
    children,
    selectedChild,
    home,
    visibleHome: buildVisibleHome(
      home,
      input.snoozedCheckInIds,
      input.hasDraft ?? false,
    ),
  };
}
