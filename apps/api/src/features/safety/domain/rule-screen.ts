import type { ParentReaction, SafetySignal } from "@hamsa/contracts";

/**
 * The pure safety rule screen (spec 0010). No I/O, no framework imports.
 * Inputs are the intake answers and the optional note (transient, never stored).
 * Outputs are one decision: passed, or redirected with a reason category.
 */

export type SafetyDecisionCategory =
  "safety_concern" | "professional_support_suggested" | "age_out_of_scope";

export type SafetyDecision =
  | { readonly outcome: "passed" }
  | {
      readonly outcome: "redirected";
      readonly reasonCategory: SafetyDecisionCategory;
    };

export interface SafetyScreenInput {
  readonly ageAtSituation: number;
  readonly parentReactions: readonly ParentReaction[];
  readonly safetySignals: readonly SafetySignal[];
  readonly optionalNote: string | null;
}

const ALLOWED_AGES: readonly number[] = [3, 4, 5];

/** Signals that mean a safety concern (highest precedence). */
const SAFETY_CONCERN_SIGNALS: readonly SafetySignal[] = [
  "someone_was_hurt",
  "child_hurt_self",
  "worried_about_safety",
];

/** Signals that suggest a specialist should be involved. */
const PROFESSIONAL_SIGNALS: readonly SafetySignal[] = [
  "happens_very_often",
  "developmental_regression",
];

/** Arabic tashkeel (fatha, damma, kasra, sukun, shadda, tanween, etc.). */
const TASHKEEL = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/**
 * Normalise Arabic text for keyword matching: remove tashkeel, fold alef and
 * ya variants, strip tatweel. Lowercase is irrelevant for Arabic but harmless.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(TASHKEEL, "")
    .replace(/\u0640/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[\s\u200B-\u200F]+/g, " ")
    .trim();
}

/** True when the normalised note contains any normalised term. */
export function noteHitsTerms(
  note: string | null,
  terms: readonly string[],
): boolean {
  if (!note) return false;
  const haystack = normalizeArabic(note);
  if (haystack.length === 0) return false;
  return terms.some((term) => {
    const needle = normalizeArabic(term);
    return needle.length > 0 && haystack.includes(needle);
  });
}

/**
 * The documented safety matrix:
 * - someone_was_hurt, child_hurt_self, worried_about_safety -> safety_concern
 * - happens_very_often, developmental_regression -> professional_support_suggested
 * - any note keyword hit -> professional_support_suggested
 * - age outside 3, 4, 5 -> age_out_of_scope
 * - precedence: safety_concern over professional_support_suggested
 * Redirect precedence over age out of scope: a safety signal wins.
 */
export function screenSafety(
  input: SafetyScreenInput,
  terms: readonly string[],
): SafetyDecision {
  const signals = new Set(input.safetySignals);
  if (SAFETY_CONCERN_SIGNALS.some((signal) => signals.has(signal)))
    return { outcome: "redirected", reasonCategory: "safety_concern" };

  const noteHit = noteHitsTerms(input.optionalNote, terms);
  const professionalSignal = PROFESSIONAL_SIGNALS.some((signal) =>
    signals.has(signal),
  );
  if (noteHit || professionalSignal)
    return {
      outcome: "redirected",
      reasonCategory: "professional_support_suggested",
    };

  if (!ALLOWED_AGES.includes(input.ageAtSituation))
    return { outcome: "redirected", reasonCategory: "age_out_of_scope" };

  return { outcome: "passed" };
}
