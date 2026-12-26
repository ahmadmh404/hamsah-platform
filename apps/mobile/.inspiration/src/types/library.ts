import type {
  BehaviorType,
  ChildSummary,
  ConversationState,
  ISODateString,
  TriggerContext,
} from "./domain";

export interface SituationRowData {
  readonly conversationId: string;
  readonly triggerContext: TriggerContext;
  readonly behaviorType: BehaviorType;
  readonly createdAt: ISODateString;
  readonly state: ConversationState;
  readonly needsCheckIn: boolean;
}

export interface LibraryPage {
  readonly rows: readonly SituationRowData[];
  /** null when this was the last page. */
  readonly nextCursor: string | null;
}

export type LibraryLoader = (cursor: string | null) => Promise<LibraryPage>;

/** The manifest's five Library states. */
export type LibraryViewState =
  "default" | "loading" | "empty" | "error" | "loading_more";

export type LibraryScenarioKey =
  | "default"
  | "loading"
  | "empty"
  | "error"
  | "loading_more"
  | "load_more_error"
  | "long_name_exact_page";

export interface LibraryScenario {
  readonly child: ChildSummary;
  readonly loader: LibraryLoader;
}
