import { ErrorCodeSchema, ErrorResponseSchema } from "./schemas";

describe("error contracts", () => {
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

  it("accepts optional field details and rejects extra envelope keys", () => {
    expect(
      ErrorResponseSchema.safeParse({
        error: {
          code: "validation",
          message_ar: "بيانات غير صحيحة",
          fields: { firstName: "مطلوب" },
        },
      }).success,
    ).toBe(true);
    expect(
      ErrorResponseSchema.safeParse({
        error: { code: "validation", message_ar: "بيانات غير صحيحة" },
        extra: true,
      }).success,
    ).toBe(false);
  });

  it("covers every documented error code", () => {
    for (const code of [
      "unauthenticated",
      "not_found",
      "validation",
      "age_out_of_scope",
      "gate_required",
      "gate_cooldown",
      "conflict",
      "rate_limited",
      "internal",
    ] as const) {
      expect(ErrorCodeSchema.safeParse(code).success).toBe(true);
    }
  });
});
