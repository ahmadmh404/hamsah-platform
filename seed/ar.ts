/**
 * Seed Arabic labels (manifest enums). The i18n module is the source of truth once it exists;
 * this file seeds it. Every string here must pass scripts/copy-lint.mjs.
 */
import type {
  TriggerContext, BehaviorType, ParentReaction, SafetySignal,
} from "../types";

export const contextLabels: Record<TriggerContext, string> = {
  play: "اللعب",
  food: "الطعام",
  sleep: "النوم",
  transition: "الانتقال والتوقف",
};

export const behaviorLabels: Record<BehaviorType, string> = {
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

export const parentReactionLabels: Record<ParentReaction, string> = {
  hit: "ضربت",
  threatened: "هددت",
  yelled: "رفعت صوتي",
  blamed: "وجّهت اللوم",
  ignored: "تجاهلت",
  gave_in: "استسلمت للطلب",
  nothing_yet: "لم أفعل شيئًا بعد",
};

export const safetySignalLabels: Record<SafetySignal, string> = {
  someone_was_hurt: "أصيب أحد",
  child_hurt_self: "أذى الطفل نفسه",
  happens_very_often: "يتكرر بشكل شديد وكثير",
  developmental_regression: "فقد مهارات كان يتقنها",
  worried_about_safety: "أشعر بالقلق على السلامة",
  none: "لا شيء من هذا",
};

export const framingDisclaimer = "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص";
