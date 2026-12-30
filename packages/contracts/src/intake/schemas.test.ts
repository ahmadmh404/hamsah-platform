import {
  INTAKE_NOTE_MAX_LENGTH,
  IntakeDraftOkResponseSchema,
  IntakeDraftPayloadSchema,
  IntakeDraftResponseSchema,
  SubmitIntakeRequestSchema,
  SubmitIntakeResponseSchema,
} from "./schemas";

const fullDraft = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

const fullSubmit = {
  ...fullDraft,
  optionalNote: " يطلب ماء كل ليلة ",
};

describe("intake contracts", () => {
  it("accepts the draft payload with any subset of fields", () => {
    expect(IntakeDraftPayloadSchema.safeParse({}).success).toBe(true);
    expect(IntakeDraftPayloadSchema.safeParse(fullDraft).success).toBe(true);
    expect(
      IntakeDraftPayloadSchema.safeParse({
        triggerContext: "play" as const,
      }).success,
    ).toBe(true);
  });

  it("rejects unknown keys, bad enums, and empty or mixed exclusive arrays", () => {
    expect(
      IntakeDraftPayloadSchema.safeParse({ ...fullDraft, optionalNote: "x" })
        .success,
    ).toBe(false);
    expect(
      IntakeDraftPayloadSchema.safeParse({ ...fullDraft, extra: 1 }).success,
    ).toBe(false);
    expect(
      IntakeDraftPayloadSchema.safeParse({
        ...fullDraft,
        ageAtSituation: 6,
      }).success,
    ).toBe(false);
    expect(
      IntakeDraftPayloadSchema.safeParse({
        ...fullDraft,
        parentReactions: ["nothing_yet" as const, "yelled" as const],
      }).success,
    ).toBe(false);
    expect(
      IntakeDraftPayloadSchema.safeParse({
        ...fullDraft,
        safetySignals: ["none" as const, "someone_was_hurt" as const],
      }).success,
    ).toBe(false);
  });

  it("rejects a behavior that does not belong to the chosen context", () => {
    expect(
      IntakeDraftPayloadSchema.safeParse({
        ...fullDraft,
        triggerContext: "play" as const,
      }).success,
    ).toBe(false);
  });

  it("rejects empty reaction and signal arrays", () => {
    expect(
      IntakeDraftPayloadSchema.safeParse({
        ...fullDraft,
        parentReactions: [],
      }).success,
    ).toBe(false);
    expect(
      IntakeDraftPayloadSchema.safeParse({ ...fullDraft, safetySignals: [] })
        .success,
    ).toBe(false);
  });

  it("returns the draft or null and rejects extra fields in the response", () => {
    expect(
      IntakeDraftResponseSchema.safeParse({ draft: fullDraft }).success,
    ).toBe(true);
    expect(IntakeDraftResponseSchema.safeParse({ draft: null }).success).toBe(
      true,
    );
    expect(
      IntakeDraftResponseSchema.safeParse({ draft: fullDraft, extra: 1 })
        .success,
    ).toBe(false);
  });

  it("accepts the ok response only", () => {
    expect(IntakeDraftOkResponseSchema.safeParse({ ok: true }).success).toBe(
      true,
    );
    expect(IntakeDraftOkResponseSchema.safeParse({ ok: false }).success).toBe(
      false,
    );
  });

  it("requires every submit answer and trims the note to null when empty", () => {
    const parsed = SubmitIntakeRequestSchema.safeParse(fullSubmit);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.optionalNote).not.toBeNull();

    const emptyNote = SubmitIntakeRequestSchema.safeParse({
      ...fullSubmit,
      optionalNote: "   ",
    });
    expect(emptyNote.success).toBe(true);
    if (emptyNote.success) expect(emptyNote.data.optionalNote).toBeNull();

    const omitted = SubmitIntakeRequestSchema.safeParse(fullDraft);
    expect(omitted.success).toBe(true);
    if (omitted.success) expect(omitted.data.optionalNote).toBeUndefined();
  });

  it("rejects a submit with an over long note or a mismatched context", () => {
    expect(
      SubmitIntakeRequestSchema.safeParse({
        ...fullSubmit,
        optionalNote: "x".repeat(INTAKE_NOTE_MAX_LENGTH + 1),
      }).success,
    ).toBe(false);
    expect(
      SubmitIntakeRequestSchema.safeParse({
        ...fullSubmit,
        triggerContext: "food" as const,
      }).success,
    ).toBe(false);
  });

  it("validates the submit response shape and uuid", () => {
    expect(
      SubmitIntakeResponseSchema.safeParse({
        conversationId: "3f9d1f2e-5c6a-4b7d-8e9f-0a1b2c3d4e5f",
        state: "safety_screening",
        next: "safety_screen",
      }).success,
    ).toBe(true);
    expect(
      SubmitIntakeResponseSchema.safeParse({
        conversationId: "not-a-uuid",
        state: "safety_screening",
        next: "safety_screen",
      }).success,
    ).toBe(false);
    expect(
      SubmitIntakeResponseSchema.safeParse({
        conversationId: "3f9d1f2e-5c6a-4b7d-8e9f-0a1b2c3d4e5f",
        state: "guidance_ready",
        next: "safety_screen",
      }).success,
    ).toBe(false);
  });
});
