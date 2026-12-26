import type { AgeYears, ChildGender } from "../types";

export const MAX_CHILDREN = 5;
export const NAME_LIMIT = 20;

export const childAgeOptions: readonly AgeYears[] = [3, 4, 5];
export const genderOrder: readonly ChildGender[] = ["boy", "girl"];

export const genderLabels: Readonly<Record<ChildGender, string>> = {
  boy: "ولد",
  girl: "بنت",
};

export const childEditorCopy = {
  title: "بيانات الطفل",
  addTitle: "إضافة طفل",
  nameLabel: "الاسم الأول",
  namePlaceholder: "مثال: ليلى",
  nameLimit: NAME_LIMIT,
  ageLabel: "العمر (بالسنوات)",
  years: "سنوات",
  genderLabel: "الجنس",
  genderHelper: "نستخدمه لصياغة الجمل فقط",
  save: "حفظ",
  saving: "جاري الحفظ...",
  deleteChild: "حذف الطفل",
  deleting: "جاري الحذف...",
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
  neutralChildName: "طفلك",
  loading: "جاري التحميل",
} as const;

export const sheetCopy = {
  close: "إغلاق",
  cancel: "إلغاء",
  retry: "حاول مرة أخرى",
  loading: "جاري التحميل",
  loadError: "تعذر التحميل الآن. يمكنك المحاولة مرة أخرى.",
  deleteCancel: "إلغاء",
} as const;
