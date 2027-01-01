import { describe, expect, it } from "vitest";
import {
  normalizeArabic,
  noteHitsTerms,
  screenSafety,
  type SafetyScreenInput,
} from "./rule-screen";

const terms = ["انتحار", "كدمات", "دم", "نزيف", "ضربته بقوة"];

const base: SafetyScreenInput = {
  ageAtSituation: 4,
  parentReactions: ["yelled"],
  safetySignals: ["none"],
  optionalNote: null,
};

describe("normalizeArabic", () => {
  it("removes tashkeel, tatweel and folds alef, ya and ta marbuta variants", () => {
    expect(normalizeArabic("كَدمَات")).toBe("كدمات");
    expect(normalizeArabic("أَحْمَد")).toBe("احمد");
    expect(normalizeArabic("إسعاف")).toBe("اسعاف");
    expect(normalizeArabic("آدم")).toBe("ادم");
    expect(normalizeArabic("على")).toBe("علي");
    expect(normalizeArabic("مدرسة")).toBe("مدرسه");
    expect(normalizeArabic("دمـــ")).toBe("دم");
  });

  it("collapses whitespace and trims", () => {
    expect(normalizeArabic("  دم   في  الوجه ")).toBe("دم في الوجه");
  });
});

describe("noteHitsTerms", () => {
  it("returns false for a null, empty or whitespace note (AC-2)", () => {
    expect(noteHitsTerms(null, terms)).toBe(false);
    expect(noteHitsTerms("", terms)).toBe(false);
    expect(noteHitsTerms("   ", terms)).toBe(false);
  });

  it("matches a term in a tashkeel or alef variant (AC-2)", () => {
    expect(noteHitsTerms("عنده دَم", terms)).toBe(true);
    expect(noteHitsTerms("لاحظت كَدَمَات على ذراعه", terms)).toBe(true);
    expect(noteHitsTerms("لاحظت كدمات", terms)).toBe(true);
  });

  it("does not match an unrelated note or an empty term list", () => {
    expect(noteHitsTerms("يرفض النوم كل ليلة", terms)).toBe(false);
    expect(noteHitsTerms("دم", [])).toBe(false);
    expect(noteHitsTerms("دم", [""])).toBe(false);
  });
});

describe("screenSafety safety matrix", () => {
  it("redirects a safety concern signal to safety_concern (AC-1)", () => {
    for (const signal of [
      "someone_was_hurt",
      "child_hurt_self",
      "worried_about_safety",
    ] as const) {
      expect(screenSafety({ ...base, safetySignals: [signal] }, terms)).toEqual(
        {
          outcome: "redirected",
          reasonCategory: "safety_concern",
        },
      );
    }
  });

  it("redirects the professional support signals to professional_support_suggested (AC-1)", () => {
    for (const signal of [
      "happens_very_often",
      "developmental_regression",
    ] as const) {
      expect(screenSafety({ ...base, safetySignals: [signal] }, terms)).toEqual(
        {
          outcome: "redirected",
          reasonCategory: "professional_support_suggested",
        },
      );
    }
  });

  it("passes when the only signal is none and the note is clean (AC-1, AC-5)", () => {
    expect(screenSafety(base, terms)).toEqual({ outcome: "passed" });
    expect(
      screenSafety({ ...base, optionalNote: "يرفض النوم كل ليلة" }, terms),
    ).toEqual({ outcome: "passed" });
  });

  it("does not redirect on the parent reaction hit; that is feature 9 (AC-1)", () => {
    expect(screenSafety({ ...base, parentReactions: ["hit"] }, terms)).toEqual({
      outcome: "passed",
    });
  });

  it("redirects a note keyword hit to professional_support_suggested (AC-2)", () => {
    expect(screenSafety({ ...base, optionalNote: "عنده دَم" }, terms)).toEqual({
      outcome: "redirected",
      reasonCategory: "professional_support_suggested",
    });
  });

  it("gives safety_concern precedence over a professional signal and a note hit (AC-3)", () => {
    expect(
      screenSafety(
        {
          ...base,
          safetySignals: ["happens_very_often", "someone_was_hurt"],
          optionalNote: "كدمات",
        },
        terms,
      ),
    ).toEqual({ outcome: "redirected", reasonCategory: "safety_concern" });
  });

  it("keeps professional_support_suggested when it comes from both a signal and a note (AC-3)", () => {
    expect(
      screenSafety(
        {
          ...base,
          safetySignals: ["developmental_regression"],
          optionalNote: "نزيف",
        },
        terms,
      ),
    ).toEqual({
      outcome: "redirected",
      reasonCategory: "professional_support_suggested",
    });
  });

  it("redirects an out of scope age to age_out_of_scope as a domain guard (AC-4)", () => {
    for (const age of [2, 6, 0]) {
      expect(screenSafety({ ...base, ageAtSituation: age }, terms)).toEqual({
        outcome: "redirected",
        reasonCategory: "age_out_of_scope",
      });
    }
  });

  it("still prefers a safety concern over an out of scope age (AC-3, AC-4)", () => {
    expect(
      screenSafety(
        { ...base, ageAtSituation: 9, safetySignals: ["someone_was_hurt"] },
        terms,
      ),
    ).toEqual({ outcome: "redirected", reasonCategory: "safety_concern" });
  });

  it("passes every allowed age with a clean note (AC-4)", () => {
    for (const ageAtSituation of [3, 4, 5]) {
      expect(screenSafety({ ...base, ageAtSituation }, terms)).toEqual({
        outcome: "passed",
      });
    }
  });
});
