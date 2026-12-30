import type {
  BehaviorType,
  ParentReaction,
  SafetySignal,
  TriggerContext,
} from "@hamsa/contracts";

export const intakeCopy = {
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
  savedLocally: "اختياراتك محفوظة. يمكنك المحاولة مرة أخرى الآن.",
  preparingTitle: "نجهّز الموقف",
  preparingA11y: "جاري التجهيز",
  preparingBody: (name: string): string =>
    `نختار لك الآن كلمات وخطوات هادئة تناسب عمر ${name}.`,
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
  noteCounter: (length: number, max: number): string =>
    `\u2066${length} / ${max}\u2069`,
  listSeparator: "، ",
  neutralChildName: "طفلك",
  loadDraftErrorTitle: "تعذر تحميل مسودتك",
  loadDraftErrorBody: "يمكنك المحاولة مرة أخرى، أو البدء من جديد.",
  startFresh: "ابدأ من جديد",
  childNotFoundTitle: "لم نجد هذا الطفل",
  childNotFoundBody: "ربما حُذفت بيانات الطفل. يمكنك العودة إلى الرئيسية.",
  returnHome: "العودة إلى الرئيسية",
  leaveTitle: "لديك اختيارات غير محفوظة",
  leaveBody: "هل تريد حفظها قبل الخروج؟",
  leaveSave: "احفظ واخرج",
  leaveDiscard: "تجاهل واخرج",
  leaveKeepEditing: "أكمل التعديل",
  leaveSaveError: "تعذر حفظ المسودة. حاول مرة أخرى.",
} as const;

export const triggerContextLabels: Readonly<Record<TriggerContext, string>> = {
  play: "اللعب",
  food: "الطعام",
  sleep: "النوم",
  transition: "الانتقال والتوقف",
};
export const triggerContextOrder: readonly TriggerContext[] = [
  "play",
  "food",
  "sleep",
  "transition",
];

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

export const safetyPlaceholderCopy = {
  title: "جاري فحص السلامة",
  body: "نراجع إجاباتك بهدوء قبل تجهيز الإرشاد المناسب.",
  loadingLabel: "جاري فحص السلامة",
  backHome: "العودة إلى الرئيسية",
} as const;

export function displayChildName(firstName: string | null): string {
  return firstName?.trim() ? firstName : intakeCopy.neutralChildName;
}
