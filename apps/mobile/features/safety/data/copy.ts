import type { SafetyReasonCategory } from "@hamsa/contracts";
import type { SupportTemplate } from "../types";

/**
 * Reviewed Arabic copy for the safety support screen, keyed by the template id
 * the server sends. Matches seed/safety-message-templates.ar.json. Calm, no
 * blame, no alarm, never red.
 */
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

/** Used when the server sends a template id this build does not know. */
export const supportTemplateByCategory: Readonly<
  Record<SafetyReasonCategory, string>
> = {
  safety_concern: "safety_concern_v1",
  professional_support_suggested: "professional_support_v1",
  age_out_of_scope: "age_out_of_scope_v1",
  template_unavailable: "template_unavailable_v1",
};

export const safetyCopy = {
  loading: "جاري تحميل الصفحة",
  loadingA11y: "جاري تحميل صفحة الدعم",
  errorTitle: "تعذر تحميل هذه الصفحة",
  errorBody: "يمكنك المحاولة مرة أخرى بهدوء، أو العودة للرئيسية.",
  notFoundTitle: "لا نجد هذا الموقف",
  notFoundBody: "ربما تم حذفه، يمكنك العودة للرئيسية والبدء من جديد.",
  retry: "حاول مرة أخرى",
  editAnswers: "عدّل إجاباتي",
  goHome: "العودة للرئيسية",
  call: "اتصال",
  open: "فتح",
  resourcesLabel: "مصادر الدعم",
  neutralLine: "يمكنك التحدث مع طبيب الأطفال أو مختص تربوي تثق به.",
  passedTitle: "هذا الموقف في نطاق همسة",
  passedOpening:
    "شكرًا لأنك شاركتنا ما تمرّ به؛ سنعرض لك بطاقة الإرشاد في الخطوة التالية.",
  passedScope:
    "تقدّم همسة أفكارًا تربوية يومية هادئة لهذا الموقف، مع قصة قصيرة تشاهدها مع طفلك.",
  fallbackTitle: "لا يوجد إرشاد لهذا الموقف بعد",
  fallbackOpening:
    "نقدّر مشاركتك لما حدث، لكن لا يتوفر لدينا إرشاد مناسب لهذا الوصف حاليًا.",
  fallbackScope:
    "تقدّم همسة أفكارًا تربوية يومية هادئة للمواقف المعتادة، ويمكنك تعديل اختياراتك لتجربة وصف أقرب.",
} as const;
