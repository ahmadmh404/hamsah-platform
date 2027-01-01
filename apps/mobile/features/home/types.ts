import type {
  ActiveSituation,
  ChildSummary,
  CheckInReminder,
  HomeResponse,
  RecentSituation,
} from "@hamsa/contracts";

export interface HomeVisibleContent {
  readonly hasDraft: boolean;
  readonly activeSituation: ActiveSituation | null;
  readonly checkIn: CheckInReminder | null;
  readonly recent: readonly RecentSituation[];
  readonly isEmpty: boolean;
}

export type HomeLoadState =
  | { readonly type: "loading" }
  | { readonly type: "children_error" }
  | { readonly type: "first_run" }
  | {
      readonly type: "home_error";
      readonly children: readonly ChildSummary[];
      readonly selectedChild: ChildSummary;
    }
  | {
      readonly type: "loading_home";
      readonly children: readonly ChildSummary[];
      readonly selectedChild: ChildSummary;
    }
  | {
      readonly type: "ready";
      readonly children: readonly ChildSummary[];
      readonly selectedChild: ChildSummary;
      readonly home: HomeResponse;
      readonly visibleHome: HomeVisibleContent;
    };
