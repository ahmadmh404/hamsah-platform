import {
  ChildResponseSchema,
  ChildSummarySchema,
  CreateChildRequestSchema,
  ErrorResponseSchema,
  HomeResponseSchema,
  ParentSchema,
  UpdateChildRequestSchema,
} from "../index";

const uuid = "123e4567-e89b-12d3-a456-426614174000";

describe("ParentSchema", () => {
  it("validates a valid parent", () => {
    const parent = {
      id: uuid,
      clerkUserId: "user_123",
      email: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };
    expect(() => ParentSchema.parse(parent)).not.toThrow();
  });

  it("rejects invalid email", () => {
    expect(
      ParentSchema.safeParse({
        id: uuid,
        clerkUserId: "user_123",
        email: "invalid-email",
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });
});

describe("child schemas", () => {
  it("validates a valid child summary and response", () => {
    const summary = { childId: uuid, firstName: "ليلى", ageYears: 4 };
    expect(ChildSummarySchema.safeParse(summary).success).toBe(true);
    expect(
      ChildResponseSchema.safeParse({ ...summary, gender: "girl" }).success,
    ).toBe(true);
    expect(
      ChildSummarySchema.safeParse({ ...summary, ageYears: 6 }).success,
    ).toBe(false);
  });

  it("validates create input and rejects ages outside the MVP range", () => {
    expect(
      CreateChildRequestSchema.safeParse({
        firstName: "ليلى",
        ageYears: 4,
        gender: "girl",
      }).success,
    ).toBe(true);
    expect(CreateChildRequestSchema.safeParse({ ageYears: 3 }).success).toBe(
      true,
    );
    expect(CreateChildRequestSchema.safeParse({ ageYears: 6 }).success).toBe(
      false,
    );
  });

  it("requires at least one field in updates", () => {
    expect(UpdateChildRequestSchema.safeParse({}).success).toBe(false);
    expect(
      UpdateChildRequestSchema.safeParse({ firstName: null }).success,
    ).toBe(true);
  });
});

describe("HomeResponseSchema", () => {
  const firstRun = {
    isFirstRun: true,
    selectedChildId: null,
    activeSituation: null,
    checkIn: null,
    recent: [],
  };

  it("accepts the explicit first-run aggregate and rejects extra fields", () => {
    expect(() => HomeResponseSchema.parse(firstRun)).not.toThrow();
    expect(
      HomeResponseSchema.safeParse({ ...firstRun, parentId: "private" })
        .success,
    ).toBe(false);
    expect(HomeResponseSchema.safeParse({ isFirstRun: "yes" }).success).toBe(
      false,
    );
  });

  it("caps recent situations at three", () => {
    const recent = Array.from({ length: 4 }, () => ({
      conversationId: uuid,
      triggerContext: "sleep",
      behaviorType: "stall_bedtime",
      createdAt: "2024-01-01T00:00:00.000Z",
    }));
    expect(
      HomeResponseSchema.safeParse({ ...firstRun, isFirstRun: false, recent })
        .success,
    ).toBe(false);
  });
});

describe("ErrorResponseSchema", () => {
  it("accepts documented error codes and rejects unknown codes or fields", () => {
    expect(
      ErrorResponseSchema.safeParse({
        error: { code: "unauthenticated", message_ar: "مطلوب تسجيل الدخول" },
      }).success,
    ).toBe(true);
    expect(
      ErrorResponseSchema.safeParse({
        error: { code: "unknown", message_ar: "خطأ" },
      }).success,
    ).toBe(false);
    expect(
      ErrorResponseSchema.safeParse({
        error: {
          code: "internal",
          message_ar: "خطأ",
          unexpected: "private",
        },
      }).success,
    ).toBe(false);
  });
});
