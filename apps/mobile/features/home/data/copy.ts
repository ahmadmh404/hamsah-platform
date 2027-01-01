import type {
  BehaviorType,
  ConversationState,
  TriggerContext,
} from "@hamsa/contracts";

export const homeCopy = {
  greeting: "أهلاً بك",
  logoAlt: "شعار همسة",
  helpingText: "مساحة هادئة لدعمك في خطوات التربية اليومية.",
  help: "المساعدة",
  settings: "الإعدادات",
  childSwitcher: "اختيار الطفل",
  childrenGroup: "الأطفال",
  activeSection: "الموقف الحالي",
  checkInSection: "متابعة بعد أسبوع",
  snooze: "ذكّرني غدًا",
  earlierSection: "مواقف سابقة",
  loading: "جاري التحميل",
  childrenLoading: "جاري تحميل قائمة الأطفال",
  emptyTitle: "لا توجد مواقف بعد",
  errorTitle: "تعذر تحميل المواقف حاليًا",
  errorBody: "يمكنك المحاولة مرة أخرى بعد لحظة.",
  retry: "حاول مرة أخرى",
  firstRunTitle: "أضف طفلك الأول",
  firstRunBody:
    "أداة تربوية إيجابية لأطفال عمر 3 إلى 5 سنوات — تساعدك في مواقف العناد والرفض اليومية.",
  addFirstChild: "أضف طفلاً",
  addChild: "إضافة طفل",
  newSituation: "موقف جديد",
  neutralChildName: "طفلك",
  draftSection: "لديك مسودة غير مكتملة",
  draftBody: "يمكنك المتابعة من حيث توقفت دون البدء من جديد.",
  resumeDraft: "أكمل الموقف",
  openSituation: "افتح الموقف",
} as const;

export const latestFor = (name: string): string => `أحدث موقف ل${name}`;
export const emptyBody = (name: string): string =>
  `عندما تواجه موقفًا صعبًا مع ${name}، ابدأ هنا لنرتب معًا خطوة هادئة.`;
export const childChipLabel = (name: string, age: number): string =>
  `${name} · ${age}`;
export const childChipA11y = (name: string, age: number): string =>
  `${name}، ${age} سنوات`;
export const checkInCopy = (name: string, contextNoun: string): string =>
  `كيف سارت الأمور مع ${name} بعد موقف ${contextNoun}؟`;
export const dayMonth = (day: number, month: string): string =>
  `${day} ${month}`;

export const triggerContextLabels = {
  play: "اللعب",
  food: "الطعام",
  sleep: "النوم",
  transition: "الانتقال والتوقف",
} satisfies Record<TriggerContext, string>;

export const triggerContextCheckInNouns = {
  play: "وقت اللعب",
  food: "وقت الطعام",
  sleep: "وقت النوم",
  transition: "الانتقال والتوقف",
} satisfies Record<TriggerContext, string>;

export const behaviorLabels = {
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
} satisfies Record<BehaviorType, string>;

export const situationBadgeLabels = {
  ready: "جاهزة",
  unfinished: "غير مكتمل",
  awaitingCheckIn: "بانتظار المتابعة",
  closed: "مغلقة",
} as const;

export const situationBadgeByState = {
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
} satisfies Record<ConversationState, keyof typeof situationBadgeLabels>;

export const formatSituationTitle = (
  context: TriggerContext,
  behavior: BehaviorType,
): string => `${triggerContextLabels[context]} — ${behaviorLabels[behavior]}`;

const monthNames: readonly string[] = [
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

/** «10 ديسمبر» with Western digits. Empty string for an unparsable date. */
export function formatDayMonth(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return dayMonth(date.getDate(), monthNames[date.getMonth()] ?? "");
}

export function displayChildName(firstName: string | null): string {
  return firstName?.trim() ? firstName : homeCopy.neutralChildName;
}
