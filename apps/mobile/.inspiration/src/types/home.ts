import type {
  BehaviorType,
  ChildSummary,
  ConversationState,
  ISODateString,
  StoryStatus,
  TriggerContext,
} from "./domain";

export interface ActiveSituation {
  readonly conversationId: string;
  readonly childFirstName: string;
  readonly triggerContext: TriggerContext;
  readonly behaviorType: BehaviorType;
  readonly state: ConversationState;
  readonly storyStatus: StoryStatus;
  readonly createdAt: ISODateString;
}

export interface CheckInReminder {
  readonly conversationId: string;
  readonly childFirstName: string;
  readonly triggerContext: TriggerContext;
  readonly dueAt: ISODateString;
}

export interface RecentSituation {
  readonly conversationId: string;
  readonly triggerContext: TriggerContext;
  readonly behaviorType: BehaviorType;
  readonly createdAt: ISODateString;
}

/** Everything Home shows for one selected child. */
export interface ChildHome {
  readonly activeSituation: ActiveSituation | null;
  readonly checkIn: CheckInReminder | null;
  readonly recent: readonly RecentSituation[];
}

/**
 * What the loader resolves with.
 * `situations: null` means children loaded but their situations failed (error card with chips).
 * A rejected promise means nothing loaded (error card, no chips).
 */
export interface HomeSnapshot {
  readonly children: readonly ChildSummary[];
  readonly selectedChildId: string | null;
  readonly situations: Readonly<Record<string, ChildHome>> | null;
}

export type HomeLoader = () => Promise<HomeSnapshot>;

/** The manifest's six Home states. */
export type HomeViewState =
  | "default"
  | "loading"
  | "first_run"
  | "no_active_situation"
  | "checkin_due"
  | "error";

export type HomeScenarioKey =
  | "default"
  | "loading"
  | "first_run"
  | "no_active_situation"
  | "checkin_due"
  | "error"
  | "error_total"
  | "long_names_max_children";
