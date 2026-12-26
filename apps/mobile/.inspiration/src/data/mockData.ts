import type { ImageSourcePropType } from "react-native";
import type {
  BehaviorType,
  ChildSummary,
  ConversationState,
  TriggerContext,
} from "../types/domain";
import type { ParentReaction, SafetySignal } from "../types/intake";
import type { ChildHome, HomeSnapshot } from "../types/home";
import type { SituationRowData } from "../types/library";
import type { SituationDetail, SituationScenarioKey } from "../types/situation";
import type { KidPlayerScenarioKey, StoryPlayback } from "../types/kidPlayer";
import type {
  Gender,
  ReminderChannel,
  ThemePreference,
  QuietHours,
} from "../types/account";
import type {
  ReasonCategory,
  SupportCardData,
  SupportScenarioKey,
} from "../types/support";
import type {
  CheckInResult,
  HowItWent,
  NextStep,
  WhatYouUsed,
  CheckInScenarioKey,
} from "../types/checkIn";

export const homeConfig = {
  /** Manifest open question: default maximum is 5 children per account. */
  maxChildren: 5,
  maxRecentRows: 3,
} as const;

export const homeIllustration: ImageSourcePropType = require("../../assets/images/hilal-lantern.png");

export const homeStrings = {
  greeting: "أهلاً بك",
  illustrationAlt: "رسم قصصي هادئ لهلال وفانوس دافئ",
  help: "المساعدة",
  settings: "الإعدادات",
  childSwitcher: "اختيار الطفل",
  childrenGroup: "الأطفال",
  addChild: "إضافة طفل",
  activeSection: "الموقف الحالي",
  openSituation: "افتح الموقف",
  checkInSection: "متابعة بعد أسبوع",
  startCheckIn: "ابدأ المتابعة",
  snooze: "ذكّرني غدًا",
  earlierSection: "مواقف سابقة",
  newSituation: "موقف جديد",
  loading: "جاري التحميل",
  emptyTitle: "لا توجد مواقف بعد",
  startSituation: "ابدأ موقفًا جديدًا",
  errorTitle: "تعذر تحميل المواقف حاليًا",
  errorBody: "يمكنك المحاولة مرة أخرى بعد لحظة، أو بدء موقف جديد.",
  retry: "حاول مرة أخرى",
  firstRunTitle: "أضف طفلك الأول",
  firstRunBody:
    "أداة تربوية إيجابية لأطفال عمر 3 إلى 5 سنوات — تساعدك في مواقف العناد والرفض اليومية.",
  addFirstChild: "أضف طفلك الأول",
  latestFor: (name: string): string => `أحدث موقف ل${name}`,
  emptyBody: (name: string): string =>
    `عندما تواجه موقفًا صعبًا مع ${name}، ابدأ هنا لنرتب معًا خطوة هادئة.`,
  allSituationsOf: (name: string): string => `كل مواقف ${name}`,
  childChip: (name: string, age: number): string => `${name} · ${age}`,
  childChipA11y: (name: string, age: number): string => `${name}، ${age} سنوات`,
  checkInCopy: (name: string, contextNoun: string): string =>
    `كيف سارت الأمور مع ${name} بعد موقف ${contextNoun}؟`,
  dayMonth: (day: number, month: string): string => `${day} ${month}`,
  dayMonthYear: (day: number, month: string, year: number): string =>
    `${day} ${month} ${year}`,
} as const;

export const libraryConfig = { pageSize: 10 } as const;

export const libraryStrings = {
  back: "رجوع إلى الرئيسية",
  editChild: "تعديل بيانات الطفل",
  listLabel: "سجل المواقف",
  loading: "جاري التحميل",
  loadMore: "عرض المزيد",
  loadingMore: "جاري التحميل…",
  loadMoreFailed: "تعذر تحميل المزيد حاليًا.",
  retry: "حاول مرة أخرى",
  emptyTitle: "لا توجد مواقف بعد",
  newSituation: "موقف جديد",
  errorBody: "يمكنك المحاولة مرة أخرى بعد لحظة، أو بدء موقف جديد.",
  title: (name: string, age: number): string => `مواقف ${name} · ${age} سنوات`,
  emptyBody: (name: string): string =>
    `عندما تسجّل موقفًا ل${name}، ستجده محفوظًا هنا للرجوع إليه في أي وقت.`,
  errorTitle: (name: string): string => `تعذر تحميل مواقف ${name}`,
} as const;

export const triggerContextLabels: Readonly<Record<TriggerContext, string>> = {
  play: "اللعب",
  food: "الطعام",
  sleep: "النوم",
  transition: "الانتقال والتوقف",
};

/** Noun used inside «بعد موقف …». Copy for food/transition is inferred, pending content review. */
export const triggerContextCheckInNouns: Readonly<
  Record<TriggerContext, string>
> = {
  play: "وقت اللعب",
  food: "وقت الطعام",
  sleep: "وقت النوم",
  transition: "الانتقال والتوقف",
};

export const behaviorLabels: Readonly<Record<BehaviorType, string>> = {
  refuse_share: "رفض المشاركة",
  hit: "ضرب",
  throw_toys: "رمي الألعاب",
  scream: "صراخ",
  refuse_food: "رفض الطعام",
  cry_at_table: "بكاء على المائدة",
  throw_or_play_with_food: "رمي الطعام أو اللعب به",
  stall_bedtime: "المماطلة قبل النوم",
  cry_bedtime: "بكاء عند النوم",
  leave_bed: "الخروج من السرير",
  refuse_to_stop: "رفض إنهاء النشاط",
  scream_on_leaving: "صراخ عند المغادرة",
  refuse_instruction: "رفض التعليمات",
};

/** «جاهزة», «بانتظار المتابعة», «مغلقة» come from the Library design; «غير مكتمل» is inferred copy (unfinished intake). */
export const situationBadgeLabels = {
  ready: "جاهزة",
  unfinished: "غير مكتمل",
  awaitingCheckIn: "بانتظار المتابعة",
  closed: "مغلقة",
} as const;

export const situationBadgeByState: Readonly<
  Record<ConversationState, keyof typeof situationBadgeLabels>
> = {
  intake_in_progress: "unfinished",
  safety_screening: "unfinished",
  redirected: "ready",
  fallback_no_template: "ready",
  guidance_ready: "ready",
  story_rendering: "ready",
  story_ready: "ready",
  story_failed: "ready",
  story_watched: "ready",
  checkin_due: "awaitingCheckIn",
  closed: "closed",
};

export const monthNames: readonly string[] = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const layla: ChildSummary = {
  childId: "child-layla",
  firstName: "ليلى",
  ageBand: 4,
};
const adam: ChildSummary = {
  childId: "child-adam",
  firstName: "آدم",
  ageBand: 3,
};

const laylaHome: ChildHome = {
  activeSituation: {
    conversationId: "conv-layla-3",
    childFirstName: "ليلى",
    triggerContext: "sleep",
    behaviorType: "stall_bedtime",
    state: "guidance_ready",
    storyStatus: "ready",
    createdAt: "2026-12-14T19:30:00",
  },
  checkIn: null,
  recent: [
    {
      conversationId: "conv-layla-2",
      triggerContext: "transition",
      behaviorType: "refuse_to_stop",
      createdAt: "2026-12-10T17:00:00",
    },
    {
      conversationId: "conv-layla-1",
      triggerContext: "food",
      behaviorType: "refuse_food",
      createdAt: "2026-12-06T13:00:00",
    },
    {
      conversationId: "conv-layla-0",
      triggerContext: "play",
      behaviorType: "refuse_share",
      createdAt: "2026-12-01T16:00:00",
    },
  ],
};

const laylaCheckIn: ChildHome = {
  ...laylaHome,
  checkIn: {
    conversationId: "conv-layla-3",
    childFirstName: "ليلى",
    triggerContext: "sleep",
    dueAt: "2026-12-21T19:30:00",
  },
};

const adamHome: ChildHome = {
  activeSituation: {
    conversationId: "conv-adam-2",
    childFirstName: "آدم",
    triggerContext: "play",
    behaviorType: "throw_toys",
    state: "story_ready",
    storyStatus: "ready",
    createdAt: "2026-12-15T16:30:00",
  },
  checkIn: null,
  recent: [
    {
      conversationId: "conv-adam-1",
      triggerContext: "food",
      behaviorType: "cry_at_table",
      createdAt: "2026-12-09T13:00:00",
    },
    {
      conversationId: "conv-adam-0",
      triggerContext: "sleep",
      behaviorType: "leave_bed",
      createdAt: "2026-12-04T20:00:00",
    },
  ],
};

const emptyChild: ChildHome = {
  activeSituation: null,
  checkIn: null,
  recent: [],
};

export const mockSnapshots = {
  default: {
    children: [layla, adam],
    selectedChildId: layla.childId,
    situations: { [layla.childId]: laylaHome, [adam.childId]: adamHome },
  },
  checkInDue: {
    children: [layla, adam],
    selectedChildId: layla.childId,
    situations: { [layla.childId]: laylaCheckIn, [adam.childId]: adamHome },
  },
  noActiveSituation: {
    children: [layla, adam],
    selectedChildId: layla.childId,
    situations: { [layla.childId]: emptyChild, [adam.childId]: adamHome },
  },
  firstRun: { children: [], selectedChildId: null, situations: {} },
  situationsFailed: {
    children: [layla, adam],
    selectedChildId: layla.childId,
    situations: null,
  },
  /** Edge: five children, one long first name, one child with a check-in due and no active card. */
  longNamesMaxChildren: {
    children: [
      { childId: "c1", firstName: "عبد الرحمن محمد", ageBand: 5 },
      layla,
      adam,
      { childId: "c4", firstName: "مريم", ageBand: 3 },
      { childId: "c5", firstName: "يوسف", ageBand: 4 },
    ],
    selectedChildId: "c1",
    situations: {
      c1: {
        activeSituation: null,
        checkIn: {
          conversationId: "conv-c1-1",
          childFirstName: "عبد الرحمن محمد",
          triggerContext: "transition",
          dueAt: "2026-12-21T10:00:00",
        },
        recent: [
          {
            conversationId: "conv-c1-1",
            triggerContext: "transition",
            behaviorType: "scream_on_leaving",
            createdAt: "2026-12-13T10:00:00",
          },
        ],
      },
      [layla.childId]: laylaHome,
      [adam.childId]: adamHome,
      c4: emptyChild,
      c5: emptyChild,
    },
  },
} as const satisfies Record<string, HomeSnapshot>;

export const scenarioLabels = {
  default: "افتراضي",
  loading: "تحميل",
  first_run: "أول مرة",
  no_active_situation: "بلا مواقف",
  checkin_due: "متابعة",
  error: "خطأ",
  error_total: "خطأ كامل",
  long_names_max_children: "حالة حدّية",
} as const;

const libraryRowPlan: ReadonlyArray<
  readonly [TriggerContext, BehaviorType, ConversationState, boolean]
> = [
  ["food", "refuse_food", "story_ready", false],
  ["sleep", "leave_bed", "checkin_due", true],
  ["play", "throw_toys", "closed", false],
  ["transition", "scream_on_leaving", "closed", false],
  ["food", "cry_at_table", "closed", false],
  ["play", "refuse_share", "closed", false],
  ["sleep", "cry_bedtime", "closed", false],
  ["transition", "refuse_instruction", "closed", false],
  ["food", "throw_or_play_with_food", "closed", false],
  ["play", "scream", "closed", false],
  ["sleep", "stall_bedtime", "closed", false],
  ["transition", "refuse_to_stop", "closed", false],
  ["play", "hit", "closed", false],
  ["food", "refuse_food", "closed", false],
  ["sleep", "leave_bed", "closed", false],
];

/** Newest first, one situation every three days going back from 12 Dec 2026. */
export const buildLibraryRows = (count: number): SituationRowData[] =>
  Array.from({ length: count }, (_, i) => {
    const [triggerContext, behaviorType, state, needsCheckIn] =
      libraryRowPlan[i % libraryRowPlan.length]!;
    const date = new Date(2026, 11, 12 - i * 3, 18, 0, 0);
    return {
      conversationId: `lib-${i + 1}`,
      triggerContext,
      behaviorType,
      state,
      needsCheckIn,
      createdAt: date.toISOString(),
    };
  });

export const libraryChildren: Readonly<
  Record<"adam" | "longName", ChildSummary>
> = {
  adam: { childId: "child-adam", firstName: "آدم", ageBand: 4 },
  longName: { childId: "c1", firstName: "عبد الرحمن محمد", ageBand: 5 },
};

export const libraryScenarioLabels = {
  default: "افتراضي",
  loading: "تحميل",
  empty: "فارغ",
  error: "خطأ",
  loading_more: "تحميل المزيد",
  load_more_error: "خطأ المزيد",
  long_name_exact_page: "حالة حدّية",
} as const;

export const triggerContextOrder: readonly TriggerContext[] = [
  "play",
  "food",
  "sleep",
  "transition",
];

export const behaviorsByContext: Readonly<
  Record<TriggerContext, readonly BehaviorType[]>
> = {
  play: ["refuse_share", "hit", "throw_toys", "scream"],
  food: ["refuse_food", "cry_at_table", "throw_or_play_with_food"],
  sleep: ["stall_bedtime", "cry_bedtime", "leave_bed"],
  transition: ["refuse_to_stop", "scream_on_leaving", "refuse_instruction"],
};

/** Labels are parent-gender-neutral and child-gender-neutral (manifest rule). */
export const parentReactionLabels: Readonly<Record<ParentReaction, string>> = {
  hit: "ضربت",
  threatened: "هددت",
  yelled: "رفعت صوتي",
  blamed: "وجّهت اللوم",
  ignored: "تجاهلت",
  gave_in: "استسلمت للطلب",
  nothing_yet: "لم أفعل شيئًا بعد",
};
export const parentReactionOrder: readonly ParentReaction[] = [
  "hit",
  "threatened",
  "yelled",
  "blamed",
  "ignored",
  "gave_in",
  "nothing_yet",
];

export const safetySignalLabels: Readonly<Record<SafetySignal, string>> = {
  someone_was_hurt: "أصيب أحد",
  child_hurt_self: "أذى الطفل نفسه",
  happens_very_often: "يتكرر بشكل شديد وكثير",
  worried_about_safety: "أشعر بالقلق على السلامة",
  developmental_regression: "فقد مهارات كان يتقنها",
  none: "لا شيء من هذا",
};
export const safetySignalOrder: readonly SafetySignal[] = [
  "someone_was_hurt",
  "child_hurt_self",
  "happens_very_often",
  "worried_about_safety",
  "developmental_regression",
  "none",
];

export const intakeStrings = {
  title: "موقف جديد",
  back: "رجوع",
  next: "التالي",
  submit: "أرسل",
  retry: "حاول مرة أخرى",
  backToReview: "العودة للمراجعة",
  loadingStep: "جاري تحميل الخطوة",
  loadingSummary: "جاري تجهيز الملخص",
  questionContext: "أين حدث الموقف؟",
  editAge: "تعديل",
  agePicker: "اختر عمر الطفل",
  questionBehavior: "ما السلوك الذي حدث؟",
  questionReactions: "ماذا فعلت؟",
  hintReactions: "يمكنك اختيار أكثر من إجابة، دون أي لوم.",
  questionSafety: "هل حدث شيء من هذا؟",
  hintSafety: "للتأكد من تقديم ما يناسب سلامة طفلك وراحتك.",
  reviewTitle: "ملخص الموقف",
  reviewHint: "راجع اختياراتك قبل إرسالها لتجهيز الإرشاد والحكاية.",
  summaryChild: "الطفل والعمر",
  summaryContext: "الوقت",
  summaryBehavior: "السلوك",
  summaryReactions: "ما فعلته",
  summarySafety: "السلامة",
  noteToggle: "إضافة تفاصيل (اختياري)",
  noteLabel: "أضف ملاحظة قصيرة إن أحببت",
  notePlaceholder: "مثال: يطلب كوب ماء عدة مرات بعد إطفاء النور...",
  scopeNotice: "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص.",
  saveErrorTitle: "تعذر حفظ هذه الخطوة",
  submitErrorTitle: "تعذر إرسال الموقف",
  savedLocally: "اختياراتك محفوظة على جهازك. يمكنك المحاولة مرة أخرى الآن.",
  preparingTitle: "نجهّز الموقف",
  preparingA11y: "جاري التجهيز",
  prepareErrorTitle: "تعذر تجهيز الموقف الآن",
  prepareErrorBody:
    "اختياراتك محفوظة على جهازك. يمكنك المحاولة مرة أخرى أو العودة للمراجعة.",
  /** Validation lines are inferred copy (Stitch has no validation variant). */
  validation: {
    context: "اختر أين حدث الموقف للمتابعة.",
    behavior: "اختر السلوك الأقرب للمتابعة.",
    reactions: "اختر إجابة واحدة على الأقل.",
    safety: "اختر إجابة واحدة على الأقل.",
  },
  stepLabel: (step: number, total: number): string =>
    `الخطوة ${step} من ${total}`,
  ageChip: (age: number): string => `العمر: ${age} سنوات`,
  ageOption: (age: number): string => `${age} سنوات`,
  contextLine: (context: string, age: number): string =>
    `${context} · ${age} سنوات`,
  childAndAge: (name: string, age: number): string => `${name} · ${age} سنوات`,
  preparingBody: (name: string): string =>
    `نختار لك الآن كلمات وخطوات هادئة تناسب عمر ${name}.`,
  /** Isolated so digits keep their order inside right-to-left text. */
  noteCounter: (length: number, max: number): string =>
    `\u2066${length} / ${max}\u2069`,
  listSeparator: "، ",
} as const;

export const intakeScenarioLabels = {
  default: "افتراضي",
  step_loading: "تحميل خطوة",
  save_error: "خطأ حفظ",
  preparing: "تجهيز",
  submit_error: "خطأ إرسال",
  prepare_error: "خطأ تجهيز",
  redirected: "تحويل أمان",
  no_template: "بلا قالب",
  resume_draft: "متابعة مسودة",
} as const;

export const situationStrings = {
  back: "رجوع",
  title: "الموقف",
  caption: (
    name: string,
    contextLabel: string,
    behaviorLabel: string,
  ): string => `${name} · ${contextLabel} — ${behaviorLabel}`,
  loading: "جاري تحميل الإرشاد",
  loadingStory: "جاري تحميل بطاقة الحكاية",
  errorTitle: "تعذر تحميل الموقف",
  errorBody: "حدث خطأ مؤقت أثناء تحميل الإرشاد. يمكنك المحاولة مرة أخرى الآن.",
  retry: "حاول مرة أخرى",
  offlineBanner: "محفوظة على جهازك — يمكنك القراءة والتشغيل دون اتصال",
  say: "قل هذا",
  doThis: "افعل هذا",
  before: "قبل:",
  after: "بعد:",
  reinforce: "عزّز:",
  avoid: "تجنّب هذا",
  why: "لماذا يحدث هذا في هذا العمر؟",
  framingNote: "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص",
  supportTitle: "مساندة إضافية عند الحاجة",
  supportResources: "مصادر المساندة",
  /** Copy for the dismiss action is inferred: the design draws no dismiss control. */
  supportDismiss: "إخفاء",
  storyTitle: "حكاية ما قبل النوم",
  storyBadgeReady: "الحكاية جاهزة",
  storyBadgePreparing: "يُجهَّز",
  storyPreparingBody: "نجهّز الحكاية، والإرشاد جاهز للقراءة",
  storyPreparingProgress: "جاري تجهيز الحكاية",
  storyFailedTitle: "تعذر تجهيز الحكاية الآن",
  storyFailedBody:
    "الإرشاد أعلاه جاهز للقراءة، ويمكنك إعادة محاولة تجهيز الحكاية الآن.",
  /** Inferred copy: shown when a story retry request itself fails. */
  storyRetryFailed: "لم نتمكن من إعادة المحاولة. جرّب بعد قليل.",
  handoffCta: "سلّم الهاتف لطفلك",
  handoffTitle: "سلّم الهاتف لطفلك؟",
  handoffBody: "ستُعرض الحكاية في وضع الطفل الهادئ والداكن بعيدًا عن أي تشتيت.",
  handoffStart: "ابدأ",
  handoffCancel: "إلغاء",
  afterStory: "بعد الحكاية",
  checkInPending: (days: number): string =>
    days === 1
      ? "المتابعة بعد يوم"
      : days === 2
        ? "المتابعة بعد يومين"
        : `المتابعة بعد ${days} ${days <= 10 ? "أيام" : "يومًا"}`,
  /** Inferred copy: due and done wording is not drawn in the design. */
  checkInDue: "حان وقت المتابعة",
  checkInStart: "ابدأ المتابعة",
  checkInDone: (date: string): string => `تمّت المتابعة في ${date}`,
} as const;

const adamGuidance = {
  empathy:
    "أنت تبذل جهدك في وقت متأخر، وهذا التباطؤ قبل النوم شائع في هذا العمر.",
  say: [
    "أنا معك حتى تهدأ، ووقت النوم قد حان الآن.",
    "يمكنك اختيار قصة قصيرة أو رشفة ماء واحدة.",
    "سأبقى بجانبك لدقائق هادئة ثم نطفئ النور.",
  ],
  doThis: {
    before: "خفّض الإضاءة وأخبره قبل النوم بخمس دقائق.",
    after: "وجّهه بلطف إلى السرير دون جدال طويل.",
    reinforce: "امدح هدوءه فور استلقائه على الوسادة.",
  },
  avoid: [
    "رفع الصوت أو التهديد عند تكرار الطلبات.",
    "فتح نقاش طويل أو تقديم وعود جديدة بعد إطفاء النور.",
  ],
  whyAtThisAge:
    "في سن الرابعة يبحث الطفل عن شعور بالأمان والقدرة على الاختيار، لذا يساعده الروتين المتوقع والاختيار المحدود على الهدوء.",
} as const;

const adamDetail: SituationDetail = {
  conversationId: "sit-adam-1",
  childFirstName: "آدم",
  ageBand: 4,
  triggerContext: "sleep",
  behaviorType: "stall_bedtime",
  state: "story_ready",
  guidance: adamGuidance,
  supportNote: null,
  storySummary: "قصة قصيرة هادئة تساعد آدم على تقبّل موعد النوم دون توتر.",
  afterStoryPrompt: "احتضن آدم بهدوء، وذكّره بكلمة لطيفة أن وقت النوم قد بدأ.",
  checkIn: { dueAt: "2026-12-28T18:00:00.000Z", completedAt: null },
  servedFromCache: false,
};

const supportNote = {
  message:
    "إذا تكررت الصعوبة أو شعرت بالإرهاق، فطلب المشورة خطوة هادئة ومطمئنة.",
  resources: [
    { id: "family-helpline", label: "خط مساندة الأسرة والطفولة" },
    { id: "parent-counseling", label: "دليل التواصل مع مختص تربوي" },
  ],
} as const;

export const situationFixtures: Readonly<
  Record<
    Exclude<SituationScenarioKey, "loading" | "error" | "retry_story_fails">,
    SituationDetail
  >
> = {
  default: adamDetail,
  story_rendering: { ...adamDetail, state: "story_rendering" },
  story_failed: { ...adamDetail, state: "story_failed" },
  offline_cached: { ...adamDetail, servedFromCache: true },
  support_note: { ...adamDetail, supportNote },
  story_watched: { ...adamDetail, state: "story_watched" },
  checkin_due: {
    ...adamDetail,
    state: "checkin_due",
    checkIn: { dueAt: "2026-12-21T18:00:00.000Z", completedAt: null },
  },
  closed: {
    ...adamDetail,
    state: "closed",
    checkIn: {
      dueAt: "2026-12-21T18:00:00.000Z",
      completedAt: "2026-12-22T09:00:00.000Z",
    },
  },
  long_content: {
    ...adamDetail,
    childFirstName: "عبد الرحمن بن محمد",
    supportNote,
    guidance: {
      ...adamGuidance,
      empathy: `${adamGuidance.empathy} ${adamGuidance.empathy} ${adamGuidance.empathy}`,
      say: adamGuidance.say.map((line) => `${line} ${line}`),
      avoid: [...adamGuidance.avoid, adamGuidance.avoid[0]],
    },
    storySummary: `${adamDetail.storySummary} ${adamDetail.storySummary}`,
  },
};

export const situationScenarioLabels: Readonly<
  Record<SituationScenarioKey, string>
> = {
  default: "الحكاية جاهزة",
  loading: "تحميل",
  error: "خطأ",
  story_rendering: "تُجهَّز الحكاية",
  story_failed: "تعذر تجهيز الحكاية",
  offline_cached: "دون اتصال",
  support_note: "مساندة إضافية",
  story_watched: "بعد الحكاية",
  checkin_due: "حان وقت المتابعة",
  closed: "مغلقة",
  retry_story_fails: "فشل إعادة التجهيز",
  long_content: "نص طويل",
};

export const kidPlayerStrings = {
  playerLabel: "مشغّل الحكاية",
  illustrationLabel: "رسم قصصي هادئ لهلال وفانوس دافئ في سماء الليل",
  play: "تشغيل الحكاية",
  pause: "إيقاف الحكاية مؤقتًا",
  progress: "تقدّم الحكاية",
  parentGate: "بوابة الوالدين",
  parentPill: "للوالدين",
  finished: "انتهت الحكاية",
  failedTitle: "تعذر تشغيل الحكاية الآن",
  failedBody: "يرجى تسليم الهاتف للوالدين للمحاولة مرة أخرى.",
  loading: "جاري تجهيز الحكاية",
} as const;

export const kidStoryFixture: StoryPlayback = {
  playbackId: "mock-playback-1",
  durationSeconds: 60,
  cues: [
    {
      startSeconds: 0,
      endSeconds: 20,
      text: "في المساء الهادئ، يغمض القمر عينيه\nوتنام النجوم الصغيرة بسلام.",
    },
    {
      startSeconds: 20,
      endSeconds: 40,
      text: "يهمس النسيم: حان وقت الراحة،\nوالفانوس الدافئ يبقى بجانبك.",
    },
    {
      startSeconds: 40,
      endSeconds: 60,
      text: "تغمض عينيك ببطء،\nوالليل يحتضنك بهدوء.",
    },
  ],
  endCard: {
    title: "وقت النوم الهادئ",
    prompt: "أحسنت الاستماع. حان الآن وقت العناق الهادئ وإغماض العينين.",
  },
};

export const kidPlayerScenarioLabels: Readonly<
  Record<KidPlayerScenarioKey, string>
> = {
  default: "جاهزة",
  paused_midway: "متوقفة مؤقتًا",
  ended: "انتهت",
  load_failed: "تعذر التحميل",
  loading: "تحميل",
  playback_error: "خطأ أثناء التشغيل",
  mark_watched_fails: "فشل تسجيل المشاهدة",
};

export const checkInStrings = {
  title: "متابعة بعد أسبوع",
  back: "رجوع",
  loading: "جاري تحميل المتابعة",
  loadErrorTitle: "تعذر تحميل المتابعة",
  loadErrorBody:
    "لم نتمكن من تحميل تفاصيل الموقف الآن. يمكنك المحاولة مرة أخرى بهدوء.",
  retry: "حاول مرة أخرى",
  savingTitle: "نحفظ متابعتك...",
  savingBody: "لحظة واحدة فقط، نحفظ اختياراتك لهذه المتابعة.",
  savingButton: "جاري الحفظ...",
  saveErrorTitle: "تعذر حفظ المتابعة",
  saveErrorBody: "إجاباتك ما زالت محفوظة هنا. يمكنك إعادة المحاولة الآن.",
  resultTitle: "شكرًا لمتابعتك",
  complete: "اكتملت المتابعة",
  goHome: "العودة للرئيسية",
  /** Inferred labels: the design draws only «العودة للرئيسية» on the result. */
  reopenGuidance: "العودة إلى الإرشاد",
  startNewIntake: "ابدأ موقفًا جديدًا",
  question1: "كيف سار الموقف هذا الأسبوع؟",
  question2: "ماذا استخدمت؟",
  question3: "ماذا تريد بعد ذلك؟",
} as const;

export const howItWentOptions: ReadonlyArray<{
  readonly id: HowItWent;
  readonly label: string;
}> = [
  { id: "easier", label: "كان أسهل" },
  { id: "about_the_same", label: "تقريبًا كما هو" },
  { id: "harder", label: "كان أصعب" },
  { id: "did_not_try", label: "لم نجرّب بعد" },
];
export const whatYouUsedOptions: ReadonlyArray<{
  readonly id: WhatYouUsed;
  readonly label: string;
}> = [
  { id: "guidance", label: "إرشاد الوالدين" },
  { id: "story", label: "الحكاية للطفل" },
  { id: "both", label: "كلاهما معًا" },
  { id: "none", label: "لم أستخدم أيًا منهما" },
];
export const nextStepOptions: ReadonlyArray<{
  readonly id: NextStep;
  readonly label: string;
}> = [
  { id: "continue_plan", label: "الاستمرار على نفس الخطة" },
  { id: "adjust_situation", label: "تعديل الموقف وتجربة أسلوب آخر" },
  { id: "close_now", label: "إغلاق هذا الموقف الآن" },
];

/** Stand-in for the backend template lookup (howItWent × triggerContext). Mock only. */
export const checkInResultByHowItWent: Readonly<Record<HowItWent, string>> = {
  easier: "كل خطوة هادئة مع طفلك تصنع فرقًا مطمئنًا.",
  about_the_same: "كل خطوة هادئة مع طفلك تصنع فرقًا مطمئنًا.",
  harder:
    "بعض الأسابيع أصعب من غيرها، وهذا طبيعي. يمكنك العودة إلى الإرشاد متى شئت.",
  did_not_try: "لا بأس، يمكنك أن تبدأ حين يناسبك الوقت.",
};

export const checkInSupportNote = {
  message:
    "إذا تكررت الصعوبة أو شعرت بالإرهاق، فطلب المشورة خطوة هادئة ومطمئنة.",
  resources: [
    { id: "family-helpline", label: "خط مساندة الأسرة والطفولة" },
    { id: "parent-counseling", label: "دليل التواصل مع مختص تربوي" },
  ],
} as const;

export const checkInDoneResult: CheckInResult = {
  supportiveMessage: checkInResultByHowItWent.easier,
  suggestedAction: "none",
  supportNote: null,
};

export const checkInScenarioLabels: Readonly<
  Record<CheckInScenarioKey, string>
> = {
  default: "الخطوة 1",
  step_2: "الخطوة 2",
  step_3: "الخطوة 3",
  loading: "تحميل",
  error: "خطأ في التحميل",
  saving: "جاري الحفظ",
  save_failed: "تعذر الحفظ",
  result_easier: "النتيجة",
  result_harder: "نتيجة مع مساندة",
  result_adjust: "نتيجة مع موقف جديد",
  closed: "مغلقة",
  long_name: "اسم طويل",
};

export const supportStrings = {
  loading: "جاري تحميل الصفحة",
  /** Inferred copy: the design draws no load error for this screen. */
  errorTitle: "تعذر تحميل هذه الصفحة",
  errorBody: "يمكنك المحاولة مرة أخرى بهدوء، أو العودة للرئيسية.",
  retry: "حاول مرة أخرى",
  editAnswers: "عدّل إجاباتي",
  goHome: "العودة للرئيسية",
  call: "اتصال",
  open: "فتح",
  resourcesLabel: "مصادر الدعم",
} as const;

export interface SupportTemplate {
  readonly title: string;
  readonly opening: string;
  readonly scope: string;
}

/** Human-authored templates, looked up by the id the backend sends. Ids and the last two texts are inferred. */
export const supportTemplates: Readonly<Record<string, SupportTemplate>> = {
  safety_concern_v1: {
    title: "نحتاج أن نتوقف هنا",
    opening:
      "شكرًا لأنك شاركتنا ما تمرّ به الآن؛ سلامتك وسلامة عائلتك هما الأهم دائمًا.",
    scope:
      "تقدّم همسة أفكارًا تربوية يومية هادئة، لكنها لا تغني عن الدعم الطبي أو النفسي أو الطارئ المتخصص.",
  },
  professional_support_v1: {
    title: "قد يفيدك دعم متخصص",
    opening:
      "شكرًا لأنك شاركتنا ما حدث؛ ما وصفته يستحق اهتمامًا أوسع من فكرة يومية.",
    scope:
      "تقدّم همسة أفكارًا تربوية يومية هادئة، ويمكن لمختص أن يرافقك بما يناسب أسرتك.",
  },
  age_out_of_scope_v1: {
    title: "هذا العمر خارج نطاق همسة حاليًا",
    opening: "نقدّر مشاركتك لما حدث مع طفلك.",
    scope:
      "تقدّم همسة أفكارًا تربوية للأعمار من 3 إلى 5 سنوات، ويمكنك تعديل اختياراتك إن كان هناك خطأ.",
  },
  template_unavailable_v1: {
    title: "لا يوجد إرشاد لهذا الموقف بعد",
    opening:
      "نقدّر مشاركتك لما حدث، لكن لا يتوفر لدينا إرشاد مناسب لهذا الوصف حاليًا.",
    scope:
      "تقدّم همسة أفكارًا تربوية يومية هادئة للمواقف المعتادة، ويمكنك تعديل اختياراتك لتجربة وصف أقرب.",
  },
};

/** Used when the backend sends a template id this build does not know. */
export const supportTemplateByCategory: Readonly<
  Record<ReasonCategory, string>
> = {
  safety_concern: "safety_concern_v1",
  professional_support_suggested: "professional_support_v1",
  age_out_of_scope: "age_out_of_scope_v1",
  template_unavailable: "template_unavailable_v1",
};

const resources = [
  {
    id: "helpline",
    label: "خط المساعدة",
    contactType: "phone",
    value: "0000",
    regionCode: "SY",
  },
  {
    id: "family-support",
    label: "مساندة الأسرة والطفل",
    contactType: "phone",
    value: "0000",
    regionCode: "SY",
  },
  {
    id: "directory",
    label: "دعم مختص قريب منك",
    contactType: "web",
    value: "https://example.org/support-directory",
    regionCode: "SY",
  },
] as const;

const supportBase: SupportCardData = {
  conversationId: "conv-support-1",
  reasonCategory: "safety_concern",
  messageTemplateId: "safety_concern_v1",
  resources,
  canEditAnswers: true,
};

export const supportFixtures: Readonly<
  Record<Exclude<SupportScenarioKey, "loading" | "error">, SupportCardData>
> = {
  safety_concern: supportBase,
  professional_support: {
    ...supportBase,
    reasonCategory: "professional_support_suggested",
    messageTemplateId: "professional_support_v1",
  },
  age_out_of_scope: {
    ...supportBase,
    reasonCategory: "age_out_of_scope",
    messageTemplateId: "age_out_of_scope_v1",
    resources: [],
  },
  template_unavailable: {
    ...supportBase,
    reasonCategory: "template_unavailable",
    messageTemplateId: "template_unavailable_v1",
    resources: [],
  },
  no_resources: { ...supportBase, resources: [] },
  cannot_edit: { ...supportBase, canEditAnswers: false },
  long_labels: {
    ...supportBase,
    resources: resources.map((r) => ({
      ...r,
      label: `${r.label} — ${r.label} في المنطقة`,
    })),
  },
};

export const supportScenarioLabels: Readonly<
  Record<SupportScenarioKey, string>
> = {
  safety_concern: "سلامة",
  professional_support: "دعم متخصص",
  age_out_of_scope: "عمر خارج النطاق",
  template_unavailable: "لا يوجد إرشاد",
  loading: "تحميل",
  error: "خطأ",
  no_resources: "دون مصادر",
  cannot_edit: "دون تعديل",
  long_labels: "نصوص طويلة",
};

export const sheetStrings = {
  close: "إغلاق",
  cancel: "إلغاء",
  retry: "حاول مرة أخرى",
  loading: "جاري التحميل",
  loadError: "تعذر التحميل الآن. يمكنك المحاولة مرة أخرى.",
} as const;

export const childEditorStrings = {
  title: "بيانات الطفل",
  addTitle: "إضافة طفل",
  nameLabel: "الاسم الأول",
  namePlaceholder: "مثال: ليلى",
  nameLimit: 20,
  nameCounter: (used: number, limit: number): string => `${used} / ${limit}`,
  ageLabel: "العمر (بالسنوات)",
  years: "سنوات",
  genderLabel: "الجنس",
  genderHelper: "نستخدمه لصياغة الجمل فقط",
  save: "حفظ",
  saving: "جاري الحفظ...",
  deleteChild: "حذف الطفل",
  deleting: "جاري الحذف...",
  /** The next group is inferred copy: the design draws no validation, error or confirmation text. */
  nameRequired: "اكتب الاسم الأول",
  ageRequired: "اختر العمر",
  genderRequired: "اختر الجنس",
  saveError:
    "تعذر حفظ بيانات الطفل. إجاباتك ما زالت هنا، يمكنك المحاولة مرة أخرى.",
  limitReached: (max: number): string => `يمكنك إضافة ${max} أطفال كحد أقصى.`,
  deleteError: "تعذر حذف الطفل الآن. يمكنك المحاولة مرة أخرى.",
  deleteTitle: (name: string): string => `حذف ${name}؟`,
  deleteBody: "سيُحذف ملف الطفل وجميع مواقفه وحكاياته نهائيًا.",
  deleteConfirm: "حذف نهائيًا",
  discardTitle: "تجاهل التغييرات؟",
  discardBody: "لم تُحفظ التغييرات التي أجريتها.",
  discardConfirm: "تجاهل",
  keepEditing: "متابعة التعديل",
  notFound: "لم نعد نجد هذا الملف.",
} as const;

export const genderLabels: Readonly<Record<Gender, string>> = {
  boy: "ولد",
  girl: "بنت",
};
export const genderOrder: readonly Gender[] = ["boy", "girl"];
export const childAgeOptions = [3, 4, 5] as const;

export const settingsStrings = {
  title: "الإعدادات والخصوصية",
  account: "الحساب",
  email: "البريد",
  theme: "المظهر",
  reminders: "التذكيرات",
  weeklyReminder: "تذكير المتابعة الأسبوعية",
  channel: "قناة التذكير",
  quietHours: "ساعات الهدوء",
  children: "الأطفال",
  editChild: (name: string): string => `تعديل ملف ${name}`,
  addChild: "إضافة طفل",
  /** Inferred: shown instead of the add button once the child limit is reached. */
  childLimit: (max: number): string => `وصلت إلى الحد الأقصى (${max} أطفال).`,
  noChildren: "لم تُضف أي طفل بعد.",
  data: "البيانات",
  exportData: "تصدير بياناتي",
  exporting: "جاري التصدير...",
  deleteAll: "حذف جميع البيانات",
  deletingAll: "جاري الحذف...",
  disclaimer: "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص.",
  help: "المساعدة",
  privacy: "سياسة الخصوصية",
  /** Inferred copy from here on. */
  saveError: "تعذر حفظ التغيير. حاول مرة أخرى.",
  exportDone: "تم طلب التصدير. ستصلك نسخة من بياناتك.",
  exportError: "تعذر التصدير الآن. حاول مرة أخرى.",
  lastExport: (date: string): string => `آخر تصدير: ${date}`,
  deleteAllTitle: "حذف جميع البيانات؟",
  deleteAllBody:
    "سيُحذف كل الأطفال وجميع المواقف والحكايات نهائيًا، ولا يمكن التراجع.",
  deleteAllConfirm: "حذف كل شيء",
  deleteAllError:
    "تعذر حذف البيانات الآن. لم يُحذف شيء، يمكنك المحاولة مرة أخرى.",
  quietHoursLabel: (start: string, end: string): string => `${start} – ${end}`,
} as const;

export const themeOptions: ReadonlyArray<{
  readonly id: ThemePreference;
  readonly label: string;
}> = [
  { id: "light", label: "فاتح" },
  { id: "dark", label: "داكن" },
  { id: "system", label: "تلقائي" },
];
export const channelOptions: ReadonlyArray<{
  readonly id: ReminderChannel;
  readonly label: string;
}> = [
  { id: "push", label: "إشعارات" },
  { id: "email", label: "بريد إلكتروني" },
  { id: "none", label: "بدون" },
];
/** Inferred: the design shows one fixed range; these presets make it changeable. */
export const quietHoursPresets: readonly QuietHours[] = [
  { start: "21:00", end: "07:00" },
  { start: "22:00", end: "06:00" },
  { start: "20:00", end: "08:00" },
];
export const privacyPolicyUrl = "https://example.org/hamsah/privacy";

export const parentGateStrings = {
  title: "للوالدين فقط",
  choicesLabel: "اختيار الرقم",
  choicesDisabledLabel: "اختيار الرقم معطّل مؤقتًا",
  hold: "أو اضغط مطولًا لمدة 3 ثوانٍ",
  holding: "استمر بالضغط...",
  cancel: "إلغاء",
  cooldown: (seconds: number): string => `حاول بعد ${seconds} ثانية`,
  /** Inferred copy: the design draws no wrong-answer or load-error text. */
  wrong: "اختيار غير صحيح، حاول مرة أخرى.",
  loading: "جاري التحضير",
  loadError: "تعذر التحقق الآن. يمكنك المحاولة مرة أخرى.",
  retry: "حاول مرة أخرى",
} as const;
