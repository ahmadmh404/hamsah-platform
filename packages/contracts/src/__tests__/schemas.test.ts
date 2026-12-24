import {
  ErrorResponseSchema,
  HomeResponseSchema,
  ParentSchema,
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

describe("HomeResponseSchema", () => {
  it("accepts the explicit first-run response and rejects extra fields", () => {
    expect(HomeResponseSchema.parse({ isFirstRun: true })).toEqual({
      isFirstRun: true,
    });
    expect(
      HomeResponseSchema.safeParse({ isFirstRun: false, parentId: "private" })
        .success,
    ).toBe(false);
    expect(HomeResponseSchema.safeParse({ isFirstRun: "yes" }).success).toBe(
      false,
    );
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
