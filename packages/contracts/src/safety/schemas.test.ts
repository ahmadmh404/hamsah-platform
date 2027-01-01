import {
  SafetyOutcomeSchema,
  SafetyReadParamsSchema,
  SafetyReadResponseSchema,
  SafetyReasonCategorySchema,
  SupportCardSchema,
  SupportResourceSchema,
} from "./schemas";

const conversationId = "3f9d1f2e-5c6a-4b7d-8e9f-0a1b2c3d4e5f";
const childId = "123e4567-e89b-42d3-a456-426614174000";
const resource = {
  id: "123e4567-e89b-42d3-a456-426614174002",
  label: "خط المساعدة",
  contactType: "phone" as const,
  value: "12345",
  regionCode: "SY",
};

const passedRead = {
  conversationId,
  childId,
  state: "safety_screening" as const,
  safetyOutcome: "passed" as const,
  reasonCategory: null,
  messageTemplateId: null,
  resources: [],
  canEditAnswers: false,
  childFirstName: "ليلى",
};

const redirectRead = {
  ...passedRead,
  state: "redirected" as const,
  safetyOutcome: "redirected" as const,
  reasonCategory: "safety_concern" as const,
  messageTemplateId: "safety_concern_v1",
  resources: [resource],
  canEditAnswers: true,
};

describe("safety contracts", () => {
  it("accepts only the four closed reason categories (AC-6)", () => {
    for (const value of [
      "safety_concern",
      "professional_support_suggested",
      "age_out_of_scope",
      "template_unavailable",
    ])
      expect(SafetyReasonCategorySchema.safeParse(value).success).toBe(true);
    expect(SafetyReasonCategorySchema.safeParse("unknown_cause").success).toBe(
      false,
    );
  });

  it("accepts passed or redirected outcomes only", () => {
    expect(SafetyOutcomeSchema.safeParse("passed").success).toBe(true);
    expect(SafetyOutcomeSchema.safeParse("redirected").success).toBe(true);
    expect(SafetyOutcomeSchema.safeParse("skipped").success).toBe(false);
  });

  it("validates a support resource and rejects a bad contact type or empty label", () => {
    expect(SupportResourceSchema.safeParse(resource).success).toBe(true);
    expect(
      SupportResourceSchema.safeParse({ ...resource, contactType: "email" })
        .success,
    ).toBe(false);
    expect(
      SupportResourceSchema.safeParse({ ...resource, label: "" }).success,
    ).toBe(false);
  });

  it("reads the safety params and requires a uuid conversation id (AC-8)", () => {
    expect(SafetyReadParamsSchema.safeParse({ conversationId }).success).toBe(
      true,
    );
    expect(
      SafetyReadParamsSchema.safeParse({ conversationId: "not-a-uuid" })
        .success,
    ).toBe(false);
  });

  it("accepts the passed read with null category and template (AC-8)", () => {
    expect(SafetyReadResponseSchema.safeParse(passedRead).success).toBe(true);
    expect(SafetyReadResponseSchema.safeParse(redirectRead).success).toBe(true);
  });

  it("keeps the safety read a strict allow list: no note, keyword, score, guidance or story field (AC-8)", () => {
    for (const leak of [
      { optionalNote: "secret" },
      { matchedKeyword: "دم" },
      { riskScore: 0.9 },
      { guidanceSnapshot: {} },
      { storyStatus: "queued" },
      { extra: 1 },
    ]) {
      expect(
        SafetyReadResponseSchema.safeParse({ ...redirectRead, ...leak })
          .success,
      ).toBe(false);
    }
  });

  it("rejects a read with a malformed uuid or a bad outcome", () => {
    expect(
      SafetyReadResponseSchema.safeParse({
        ...passedRead,
        conversationId: "nope",
      }).success,
    ).toBe(false);
    expect(
      SafetyReadResponseSchema.safeParse({
        ...passedRead,
        safetyOutcome: "pending",
      }).success,
    ).toBe(false);
  });

  it("accepts the support card and rejects extra fields (AC-9)", () => {
    const card = {
      conversationId,
      reasonCategory: "professional_support_suggested",
      messageTemplateId: "professional_support_v1",
      resources: [resource],
      canEditAnswers: true,
    };
    expect(SupportCardSchema.safeParse(card).success).toBe(true);
    expect(SupportCardSchema.safeParse({ ...card, extra: 1 }).success).toBe(
      false,
    );
    expect(
      SupportCardSchema.safeParse({ ...card, messageTemplateId: "" }).success,
    ).toBe(false);
  });
});
