export const parentGateCopy = {
  title: "للوالدين فقط",
  choicesLabel: "اختيار الرقم",
  choicesDisabledLabel: "اختيار الرقم معطّل مؤقتًا",
  cancel: "إلغاء",
  cooldown: (seconds: number): string => `حاول بعد ${seconds} ثانية`,
  wrong: "اختيار غير صحيح، حاول مرة أخرى.",
  loading: "جاري التحضير",
  loadError: "تعذر التحقق الآن. يمكنك المحاولة مرة أخرى.",
  retry: "حاول مرة أخرى",
} as const;
