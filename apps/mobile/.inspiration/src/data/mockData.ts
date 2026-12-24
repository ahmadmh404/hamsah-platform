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
