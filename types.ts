/**
 * types.ts — همسة (Hamsah) data contract. Source: screens-manifest.json v2.1.0.
 * Presentational components are typed against this file; the backend returns these shapes.
 * Enum ids are the contract; Arabic labels live in the i18n module, never here.
 * No field on any screen's anti_fields list (or the global list) may appear in this file.
 */

export type ISODateString = string;

/* ───────────── Enums (ids are the contract) ───────────── */

export const CHILD_GENDERS = ["boy", "girl"] as const;
export type ChildGender = (typeof CHILD_GENDERS)[number];

export const AGE_BANDS = [3, 4, 5] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export const TRIGGER_CONTEXTS = [
  "play",
  "food",
  "sleep",
  "transition",
] as const;
export type TriggerContext = (typeof TRIGGER_CONTEXTS)[number];

export const BEHAVIORS_BY_CONTEXT = {
  play: ["refuse_share", "hit", "throw_toys", "scream"],
  food: ["refuse_food", "cry_at_table", "throw_or_play_with_food"],
  sleep: ["stall_bedtime", "cry_bedtime", "leave_bed"],
  transition: ["refuse_to_stop", "scream_on_leaving", "refuse_instruction"],
} as const satisfies Record<TriggerContext, readonly string[]>;

export type BehaviorByContext = typeof BEHAVIORS_BY_CONTEXT;
export type BehaviorType = BehaviorByContext[TriggerContext][number];
/** A behavior valid for a specific context. */
export type BehaviorOf<C extends TriggerContext> = BehaviorByContext[C][number];

/** Display/priority order for the "what you tried" step. */
export const PARENT_REACTIONS = [
  "hit",
  "threatened",
  "yelled",
  "blamed",
  "ignored",
  "gave_in",
  "nothing_yet",
] as const;
export type ParentReaction = (typeof PARENT_REACTIONS)[number];

export const SAFETY_SIGNALS = [
  "someone_was_hurt",
  "child_hurt_self",
  "happens_very_often",
  "developmental_regression",
  "worried_about_safety",
  "none",
] as const;
export type SafetySignal = (typeof SAFETY_SIGNALS)[number];

export const CONVERSATION_STATES = [
  "intake_in_progress",
  "safety_screening",
  "redirected",
  "fallback_no_template",
  "guidance_ready",
  "story_rendering",
  "story_ready",
  "story_failed",
  "story_watched",
  "checkin_due",
  "closed",
] as const;
export type ConversationState = (typeof CONVERSATION_STATES)[number];

export type StoryStatus = "queued" | "rendering" | "ready" | "failed";
export type SafetyOutcome = "passed" | "redirected";
export type ThemePreference = "light" | "dark" | "system";
export type ReminderChannel = "push" | "email" | "none";

/* ───────────── Shared value types ───────────── */

export type ChildSummary = {
  childId: string;
  firstName: string;
  ageBand: AgeBand;
};

export type SupportResource = {
  label: string;
  contactType: "phone" | "web";
  value: string;
  regionCode: string;
};

/* ───────────── Conversation (the workflow unit; backend aggregate view) ───────────── */

export interface GuidanceCardSnapshot {
  templateKey: string;
  templateVersion: number;
  empathyHeader: string;
  whyAtThisAge: string;
  sayThis: readonly [string, string, string];
  doThis: { before: string; after: string; reinforce: string };
  avoidThis: string;
  pivot: string;
  whenToSeekSupport: string;
  framingDisclaimer: string;
  /** Shown on 04 after the story is watched. */
  afterStoryPrompt: string;
  /** Shown on the 05 end card (parent-addressed). */
  endCardPrompt: string;
}

export interface Conversation {
  /** v2 (optional, additive) */
  intakeMode?: IntakeMode;
  storyKind?: StoryKind;
  storyStage?: StoryStage | null;
  characterId?: CharacterId | null;
  composeAttempts?: 0 | 1 | 2;
  conversationId: string;
  childId: string;
  state: ConversationState;
  triggerContext: TriggerContext;
  behaviorType: BehaviorType;
  parentReactions: ParentReaction[];
  safetySignals: SafetySignal[];
  ageAtSituation: AgeBand;
  genderSnapshot: ChildGender;
  templateKey: string | null;
  templateVersion: number | null;
  guidanceSnapshot: GuidanceCardSnapshot | null;
  supportSuggestion: boolean;
  safetyOutcome: SafetyOutcome | null;
  storyStatus: StoryStatus;
  muxPlaybackId: string | null;
  watchedAt: ISODateString | null;
  /** watchedAt + 7d, else createdAt + 7d */
  checkInDueAt: ISODateString | null;
  createdAt: ISODateString;
}

/* ───────────── 01-home ───────────── */

export interface ChildSwitcher {
  children: ChildSummary[];
  selectedChildId: string;
}
export type OnSelectChild = (childId: string) => void;
export type OnAddChild = () => void;

export interface ActiveSituationCard {
  conversationId: string;
  childFirstName: string;
  triggerContext: TriggerContext;
  behaviorType: BehaviorType;
  state: ConversationState;
  storyStatus: StoryStatus;
  createdAt: ISODateString;
}
export type OnOpenSituation = (conversationId: string) => void;

export interface CheckInReminderCard {
  conversationId: string;
  childFirstName: string;
  dueAt: ISODateString;
}
export type OnOpenCheckIn = (conversationId: string) => void;
export type OnSnoozeOneDay = (conversationId: string) => void;

export interface StartCard {
  selectedChildFirstName: string;
  supportedContexts: TriggerContext[];
}
export type OnBeginIntake = () => void;

export interface FirstRunCard {
  scopeNotice: string;
  hasChildren: boolean;
}
export type OnAddFirstChild = () => void;

export interface RecentSituationRow {
  conversationId: string;
  label: string;
  createdAt: ISODateString;
}
export type OnOpenLibrary = () => void;

export type HomeState =
  | "default"
  | "loading"
  | "first_run"
  | "no_active_situation"
  | "checkin_due"
  | "error";

/* ───────────── 02-child-library ───────────── */

export interface ChildHeader {
  childId: string;
  firstName: string;
  ageBand: AgeBand;
}
export type OnEditChild = (childId: string) => void;

export interface SituationRow {
  conversationId: string;
  triggerContext: TriggerContext;
  behaviorType: BehaviorType;
  createdAt: ISODateString;
  state: ConversationState;
  needsCheckIn: boolean;
}

export interface Pagination {
  nextCursor: string | null;
}
export type OnLoadMore = (cursor: string) => void;

export type ChildLibraryState =
  "default" | "loading" | "empty" | "error" | "loading_more";

/* ───────────── 03-guided-intake ───────────── */

export interface IntakeStepState {
  stepIndex: 1 | 2 | 3 | 4 | 5;
  totalSteps: 5;
  canGoBack: boolean;
  validationError: string | null;
}
export type OnIntakeNext = () => void;
export type OnIntakeBack = () => void;
export type OnSaveDraft = (draft: IntakeDraft) => void;

export interface IntakeDraft {
  childId: string;
  ageAtSituation: AgeBand;
  triggerContext: TriggerContext;
  /** Must belong to triggerContext. */
  behaviorType: BehaviorType;
  /** min 1; 'nothing_yet' is exclusive. */
  parentReactions: ParentReaction[];
  /** min 1; 'none' is exclusive. */
  safetySignals: SafetySignal[];
  /** max 140 chars; screened, never used in guidance. */
  optionalNote: string | null;
}
export type OnSelectContext = (context: TriggerContext) => void;
export type OnSelectBehavior = (behavior: BehaviorType) => void;
export type OnToggleReaction = (reaction: ParentReaction) => void;
export type OnToggleSafetySignal = (signal: SafetySignal) => void;
export type OnExpandNote = () => void;
export type OnSubmitIntake = (draft: IntakeDraft) => void;

export interface AgeConfirmChip {
  ageYears: AgeBand;
  outOfScope: boolean;
}
export type OnConfirmAge = () => void;

export interface ReviewSummary {
  lines: Array<{ label: string; value: string }>;
  scopeNotice: string;
}
export type OnEditStep = (stepIndex: IntakeStepState["stepIndex"]) => void;

export type IntakeScreenState =
  "default" | "validation_error" | "submitting" | "error";

/* ───────────── 04-situation-view ───────────── */

export type GuidanceCard = GuidanceCardSnapshot;
export type OnExpandWhy = () => void;
export type OnCopyToClipboard = (text: string) => void;

export interface SupportNote {
  visible: boolean;
  message: string;
  resources: SupportResource[];
}
export type OnOpenResource = (resource: SupportResource) => void;
export type OnDismissNote = () => void;

export interface StoryPrepStatus {
  /** v2 (optional) */
  kind?: StoryKind;
  /** v2 (optional): plain-text stages, never a percentage */
  stage?: StoryStage | null;
  storyStatus: StoryStatus;
  /** 120–240 */
  durationSeconds: number | null;
  muxPlaybackId: string | null;
}
export type OnRetryStory = (conversationId: string) => void;
export type OnStartKidMode = (
  conversationId: string,
  mode?: PlaybackMode,
) => void;

export interface KidModeConfirmDrawer {
  /** v2 (optional): 'audio_only' only when an audio file exists */
  availableModes?: PlaybackMode[];
  childFirstName: string;
  reminderText: string;
}
export type OnConfirmStart = () => void;
export type OnCancel = () => void;

export interface AfterStoryPrompt {
  /** state in story_watched | checkin_due | closed */
  visible: boolean;
  /** From guidanceSnapshot.afterStoryPrompt. */
  promptText: string;
}

export interface CheckInStatusLine {
  dueAt: ISODateString;
  isDue: boolean;
  completedAt: ISODateString | null;
}

export type SituationViewState =
  | "loading"
  | "offline_cached"
  | Extract<
      ConversationState,
      | "guidance_ready"
      | "story_rendering"
      | "story_ready"
      | "story_failed"
      | "story_watched"
      | "checkin_due"
      | "closed"
    >;

/* ───────────── 05-kid-mode-player ───────────── */

export interface MuxSanctuaryPlayerState {
  /** v2 (optional) */
  mode?: PlaybackMode;
  audioUrl?: string | null;
  playbackId: string;
  captionsTrackUrl: string;
  isPlaying: boolean;
  positionSeconds: number;
  durationSeconds: number;
  ended: boolean;
}
export type OnPlay = () => void;
export type OnPause = () => void;
export type OnReplaySameStory = () => void;
export type OnOpenParentGate = () => void;

export interface EndCardPrompt {
  promptText: string;
  triggerContext: TriggerContext;
}

export type KidPlayerState =
  "ready" | "playing" | "paused" | "ended" | "load_failed";

/* ───────────── 06-one-week-checkin ───────────── */

export type HowItWent = "easier" | "about_the_same" | "harder" | "did_not_try";
export type WhatYouUsed =
  "say_this" | "do_this" | "story_conversation" | "something_else";
export type CheckInNextStep = "same_guidance" | "new_situation" | "pause";

export interface CheckInStep {
  stepIndex: 1 | 2 | 3;
  question: string;
  options: Array<{ id: string; label: string }>;
}
export type OnSelectOption = (optionId: string) => void;
export type OnCheckInBack = () => void;

export interface CheckInAnswers {
  conversationId: string;
  howItWent: HowItWent;
  whatYouUsed: WhatYouUsed;
  nextStep: CheckInNextStep;
}
export type OnSubmitCheckIn = (answers: CheckInAnswers) => void;
export type OnDismissWithoutAnswering = (conversationId: string) => void;

export interface CheckInResult {
  supportiveMessage: string;
  suggestedAction: "reopen_guidance" | "start_new_intake" | "none";
  /** true when howItWent = harder; non-blocking. */
  supportSuggestion: boolean;
}
export type OnReopenGuidance = () => void;
export type OnStartNewIntake = () => void;
export type OnClose = () => void;

export type CheckInScreenState =
  "step_1" | "step_2" | "step_3" | "result" | "error";

/* ───────────── 07-safety-and-fallback ───────────── */

export type SupportReasonCategory =
  | "safety_concern"
  | "professional_support_suggested"
  | "age_out_of_scope"
  | "template_unavailable";

export interface SupportCard {
  /** null when a chat-origin redirect happened before any situation existed (v2) */
  conversationId?: string | null;
  reasonCategory: SupportReasonCategory;
  messageTemplateId: string;
  /** Empty for template_unavailable and age_out_of_scope. */
  resources: SupportResource[];
  canEditAnswers: boolean;
}
export type OnEditAnswers = () => void;
export type OnBackToHome = () => void;

export type SafetyScreenState = SupportReasonCategory;

/* ───────────── overlay:child-editor ───────────── */

export interface ChildForm {
  childId: string | null;
  /** max 20 */
  firstName: string;
  ageYears: AgeBand;
  gender: ChildGender;
}
export type OnSaveChild = (form: ChildForm) => void;
/** Requires parent gate. */
export type OnDeleteChild = (childId: string) => void;

/* ───────────── overlay:settings-privacy ───────────── */

export interface AccountSummary {
  email: string | null;
  preferredTheme: ThemePreference;
}
export type OnUpdateTheme = (theme: ThemePreference) => void;
export type OnSignOut = () => void;
export type OnManageAccountViaClerk = () => void;

export interface ReminderSettings {
  checkInReminderEnabled: boolean;
  channel: ReminderChannel;
  /** "HH:mm" */
  quietHours: { start: string; end: string };
}
export type OnToggleReminder = (enabled: boolean) => void;
export type OnSetChannel = (channel: ReminderChannel) => void;
export type OnSetQuietHours = (hours: ReminderSettings["quietHours"]) => void;

export interface ChildrenList {
  children: ChildSummary[];
}
export type OnOpenChildEditor = (childId: string) => void;

export interface DataControls {
  lastExportAt: ISODateString | null;
}
export type OnExportMyData = () => void;
/** The next three require the parent gate. */
export type OnDeleteSituation = (conversationId: string) => void;
export type OnDeleteChildAndData = (childId: string) => void;
export type OnDeleteAllData = () => void;

export interface HelpAndLegal {
  educationalDisclaimerText: string;
  privacyPolicyUrl: string;
  contactEmail: string;
}
export type OnOpenHelp = () => void;
export type OnContactSupport = () => void;

/* ───────────── overlay:parent-gate ───────────── */

export interface ParentGateChallenge {
  /** Server-issued; the answer is verified server-side and never reaches the client. */
  challengeId: string;
  challengeType: "arabic_number_word" | "press_and_hold_3s";
  /** Six Arabic number words. */
  choices: readonly [string, string, string, string, string, string];
  attemptsRemaining: number;
  /** 60 s after 3 failures. */
  cooldownSecondsRemaining: number;
}
export type OnSubmitAnswer = (challengeId: string, choiceIndex: number) => void;
export type OnCompleteHold = (challengeId: string) => void;

/* ═════════════ v2 (Proposed; manifest 3.0.0). Additive: v1 consumers keep compiling. ═════════════ */

export const INTAKE_MODES = ["guided", "chat"] as const;
export type IntakeMode = (typeof INTAKE_MODES)[number];

export type StoryKind = "library" | "composed";

export const STORY_STAGES = [
  "scenario",
  "scenes",
  "voice",
  "video",
  "upload",
  "review",
] as const;
export type StoryStage = (typeof STORY_STAGES)[number];

export type PlaybackMode = "video" | "audio_only";

/** Seed list; the character kit is the source of truth. */
export const CHARACTER_IDS = ["bear", "rabbit", "fox", "owl"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];

/* ───────────── 03c-chat-intake ───────────── */

export const CHAT_SLOTS = [
  "triggerContext",
  "behaviorType",
  "parentReactions",
  "safetySignals",
] as const;
export type ChatSlot = (typeof CHAT_SLOTS)[number];
export const CHAT_MAX_TURNS = 6;
export const CHAT_MAX_MESSAGE_LENGTH = 280;

export interface ChatMessage {
  messageId: string;
  role: "assistant" | "parent";
  /** Assistant text is fixed copy from the i18n module; parent text lives on the device only. */
  text: string;
  questionId: ChatSlot | null;
}

export interface ChatProgress {
  turn: number;
  maxTurns: typeof CHAT_MAX_TURNS;
}

export interface ChatComposer {
  maxLength: typeof CHAT_MAX_MESSAGE_LENGTH;
  isSending: boolean;
  canSend: boolean;
}

export interface QuickReplyOption {
  id: string;
  label: string;
}

export interface ChatConfirmCard {
  lines: Array<{ label: string; value: string }>;
  scopeNotice: string;
}

/** What the app keeps between turns. Option ids only; never the message text. */
export type ProposedIntake = Partial<
  Pick<
    IntakeDraft,
    "triggerContext" | "behaviorType" | "parentReactions" | "safetySignals"
  >
>;

export interface ChatIntakeState {
  childId: string;
  turn: number;
  asked: ChatSlot[];
  proposed: ProposedIntake;
}

/** Request only. The server never returns this text. */
export interface ChatTurnRequest {
  state: ChatIntakeState;
  message: string;
}

export type ChatTurnResponse =
  | {
      kind: "ask";
      state: ChatIntakeState;
      slot: ChatSlot;
      quickReplies: QuickReplyOption[];
    }
  | { kind: "confirm"; state: ChatIntakeState; summary: ChatConfirmCard }
  | { kind: "fallback_to_steps"; state: ChatIntakeState }
  | { kind: "redirect"; support: SupportCard };

export type OnSendMessage = (text: string) => void;
export type OnPickQuickReply = (optionId: string) => void;
export type OnConfirmAndSubmit = () => void;
export type OnEditInSteps = () => void;
export type OnSwitchToSteps = () => void;

export type ChatIntakeScreenState =
  | "default"
  | "sending"
  | "confirm"
  | "unsure_fallback"
  | "provider_unavailable"
  | "error";

/* ───────────── overlay:story-options ───────────── */

export interface StoryOptions {
  characterId: CharacterId;
  /** Max 4 static portraits. */
  characters: Array<{ id: CharacterId; label: string }>;
}
export type OnChooseCharacter = (characterId: CharacterId) => void;
export type OnStartComposition = (
  conversationId: string,
  characterId: CharacterId,
) => void;

/* ───────────── overlays (v2.1) ───────────── */

export interface CoParentInvite {
  inviteId: string;
  expiresAt: ISODateString;
  status: "pending" | "accepted" | "revoked";
}
export interface HouseholdMember {
  memberId: string;
  isYou: boolean;
  joinedAt: ISODateString;
}
export type OnCreateInvite = () => void;
export type OnRevokeInvite = (inviteId: string) => void;
/** Requires parent gate. */
export type OnRemoveMember = (memberId: string) => void;

export interface ShareCardPayload {
  conversationId: string;
  /** Default false. */
  includeChildName: boolean;
}
export type OnShareCard = (payload: ShareCardPayload) => void;
