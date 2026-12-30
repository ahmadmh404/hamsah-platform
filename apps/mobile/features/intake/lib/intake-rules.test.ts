import {
  createEmptyDraft,
  draftsEqual,
  firstIncompleteStep,
  resumeDraft,
  sanitizeDraft,
  toDraftPayload,
  toSubmission,
  toggleReaction,
  toggleSafetySignal,
  validateStep,
  withContext,
} from "./intake-rules";

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "آدم",
  ageYears: 4 as const,
};

const full = {
  ...createEmptyDraft(child),
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

describe("intake rules", () => {
  it("builds an empty draft at the child's age", () => {
    expect(createEmptyDraft(child)).toEqual({
      ageAtSituation: 4,
      triggerContext: null,
      behaviorType: null,
      parentReactions: [],
      safetySignals: [],
      optionalNote: "",
    });
  });

  it("toggles a multi select where the exclusive answer stands alone", () => {
    expect(toggleReaction(["hit", "yelled"], "nothing_yet")).toEqual([
      "nothing_yet",
    ]);
    expect(toggleReaction(["nothing_yet"], "hit")).toEqual(["hit"]);
    expect(toggleReaction(["nothing_yet"], "nothing_yet")).toEqual([]);
    expect(toggleSafetySignal(["someone_was_hurt"], "none")).toEqual(["none"]);
    expect(toggleSafetySignal(["none"], "worried_about_safety")).toEqual([
      "worried_about_safety",
    ]);
  });

  it("drops a behavior when the context changes to one it does not belong to", () => {
    const changed = withContext(full, "food");
    expect(changed.triggerContext).toBe("food");
    expect(changed.behaviorType).toBeNull();
    const kept = withContext({ ...full, behaviorType: "cry_at_table" }, "food");
    expect(kept.behaviorType).toBe("cry_at_table");
  });

  it("validates each step calmly", () => {
    expect(validateStep(1, createEmptyDraft(child))).toBe(
      "اختر أين حدث الموقف للمتابعة.",
    );
    expect(validateStep(1, full)).toBeNull();
    expect(validateStep(2, { ...full, behaviorType: null })).toBe(
      "اختر السلوك الأقرب للمتابعة.",
    );
    expect(validateStep(3, { ...full, parentReactions: [] })).toBe(
      "اختر إجابة واحدة على الأقل.",
    );
    expect(validateStep(4, { ...full, safetySignals: [] })).toBe(
      "اختر إجابة واحدة على الأقل.",
    );
    expect(validateStep(5, full)).toBeNull();
  });

  it("finds the first incomplete step", () => {
    expect(firstIncompleteStep(createEmptyDraft(child))).toBe(1);
    expect(firstIncompleteStep({ ...full, parentReactions: [] })).toBe(3);
    expect(firstIncompleteStep(full)).toBe(5);
  });

  it("sanitizes inconsistent draft values and caps the note", () => {
    const repaired = sanitizeDraft({
      ...full,
      triggerContext: "food",
      behaviorType: "leave_bed",
      parentReactions: ["hit", "nothing_yet"],
      safetySignals: ["none", "someone_was_hurt"],
      optionalNote: "x".repeat(200),
    });
    expect(repaired.behaviorType).toBeNull();
    expect(repaired.parentReactions).toEqual(["nothing_yet"]);
    expect(repaired.safetySignals).toEqual(["none"]);
    expect(repaired.optionalNote).toHaveLength(140);
  });

  it("resumes a saved draft, overriding the stored child age", () => {
    const resumed = resumeDraft(child, {
      ageAtSituation: 5,
      triggerContext: "food",
      behaviorType: "refuse_food",
      parentReactions: ["yelled"],
    });
    expect(resumed.ageAtSituation).toBe(5);
    expect(resumed.triggerContext).toBe("food");
    expect(resumed.behaviorType).toBe("refuse_food");
    expect(resumed.safetySignals).toEqual([]);
    expect(firstIncompleteStep(resumed)).toBe(4);
  });

  it("builds a submission only when every step is valid, with a trimmed note", () => {
    expect(toSubmission(createEmptyDraft(child))).toBeNull();
    const submission = toSubmission({ ...full, optionalNote: "   " });
    expect(submission).toEqual({
      ageAtSituation: 4,
      triggerContext: "sleep",
      behaviorType: "stall_bedtime",
      parentReactions: ["yelled"],
      safetySignals: ["none"],
      optionalNote: null,
    });
    const titled = toSubmission({ ...full, optionalNote: "  ملاحظة  " });
    expect(titled?.optionalNote).toBe("ملاحظة");
  });

  it("never puts the note into the saved draft payload", () => {
    const payload = toDraftPayload({ ...full, optionalNote: "سري" });
    expect(Object.keys(payload)).toEqual([
      "ageAtSituation",
      "triggerContext",
      "behaviorType",
      "parentReactions",
      "safetySignals",
    ]);
    expect(JSON.stringify(payload)).not.toContain("سري");
  });

  it("compares drafts for the dirty flag ignoring answer order", () => {
    expect(draftsEqual(full, { ...full, optionalNote: "" })).toBe(true);
    expect(
      draftsEqual(full, { ...full, parentReactions: ["hit", "yelled"] }),
    ).toBe(false);
    expect(
      draftsEqual(
        { ...full, parentReactions: ["hit", "yelled"] },
        { ...full, parentReactions: ["yelled", "hit"] },
      ),
    ).toBe(true);
  });
});
