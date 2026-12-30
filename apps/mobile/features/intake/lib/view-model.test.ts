import {
  behaviorOptionsFor,
  buildReviewLines,
  contextOptions,
  reactionOptions,
  safetyOptions,
} from "./view-model";
import { createEmptyDraft } from "./intake-rules";

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};

describe("intake view model", () => {
  it("lists every trigger context in order with Arabic labels", () => {
    expect(contextOptions().map(({ id }) => id)).toEqual([
      "play",
      "food",
      "sleep",
      "transition",
    ]);
    expect(contextOptions()[0]).toEqual({ id: "play", label: "اللعب" });
  });

  it("filters behavior options to the chosen context", () => {
    expect(behaviorOptionsFor(null, [])).toEqual([]);
    const sleep = behaviorOptionsFor("sleep", [
      "stall_bedtime",
      "cry_bedtime",
      "leave_bed",
    ]);
    expect(sleep).toHaveLength(3);
    expect(sleep[0]).toEqual({
      id: "stall_bedtime",
      label: "المماطلة قبل النوم",
    });
  });

  it("marks the exclusive reactions and safety signals", () => {
    const reactions = reactionOptions();
    expect(reactions.find((o) => o.id === "nothing_yet")?.exclusive).toBe(true);
    expect(reactions.find((o) => o.id === "yelled")?.exclusive).toBe(false);
    const safety = safetyOptions();
    expect(safety.find((o) => o.id === "none")?.exclusive).toBe(true);
    expect(safety.find((o) => o.id === "none")?.label).toBe("لا شيء من هذا");
  });

  it("builds the review summary lines from the chosen answers", () => {
    const lines = buildReviewLines("ليلى", {
      ...createEmptyDraft(child),
      triggerContext: "sleep",
      behaviorType: "leave_bed",
      parentReactions: ["hit", "yelled"],
      safetySignals: ["none"],
    });
    expect(lines).toEqual([
      { label: "الطفل والعمر", value: "ليلى · 4 سنوات" },
      { label: "الوقت", value: "النوم" },
      { label: "السلوك", value: "الخروج من السرير" },
      { label: "ما فعلته", value: "ضربت، رفعت صوتي" },
      { label: "السلامة", value: "لا شيء من هذا" },
    ]);
  });
});
