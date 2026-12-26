import type {
  QuietHours,
  ReminderChannel,
  ThemePreference,
} from "@hamsa/contracts";

export const settingsCopy = {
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
  childLimit: (max: number): string => `وصلت إلى الحد الأقصى (${max} أطفال).`,
  noChildren: "لم تُضف أي طفل بعد.",
  disclaimer: "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص.",
  saveError: "تعذر حفظ التغيير. حاول مرة أخرى.",
  loading: "جاري التحميل",
  loadError: "تعذر التحميل الآن. يمكنك المحاولة مرة أخرى.",
  retry: "حاول مرة أخرى",
  close: "إغلاق",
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
  { id: "local", label: "إشعار محلي" },
  { id: "none", label: "بدون" },
];

export const quietHoursPresets: readonly QuietHours[] = [
  { start: "21:00", end: "07:00" },
  { start: "22:00", end: "06:00" },
  { start: "20:00", end: "08:00" },
];

/**
 * «21:00» → «9:00 م» (Western digits, Arabic day part). Morning is ص and
 * evening is م. Returns the input unchanged when it is not HH:mm.
 */
export function formatClock(hhmm: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!match) return hhmm;
  const hours = Number(match[1]);
  const minutes = match[2];
  if (hours > 23) return hhmm;
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return `${twelve}:${minutes} ${hours >= 12 ? "م" : "ص"}`;
}

/**
 * «21:00», «07:00» → «7:00 ص – 9:00 م». In RTL the morning (end) reads on
 * the right and the evening (start) on the left, as drawn in the design.
 */
export function formatQuietHours(start: string, end: string): string {
  return `${formatClock(end)} – ${formatClock(start)}`;
}

export function quietHoursKey(hours: QuietHours): string {
  return `${hours.start}-${hours.end}`;
}
