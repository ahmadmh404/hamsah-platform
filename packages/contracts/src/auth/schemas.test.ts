import { SignInRequestSchema, VerifyCodeRequestSchema } from "./schemas";

describe("auth contracts", () => {
  it("accepts a valid email identifier and rejects invalid ones or extra keys", () => {
    expect(
      SignInRequestSchema.safeParse({ identifier: "parent@example.com" })
        .success,
    ).toBe(true);
    expect(
      SignInRequestSchema.safeParse({ identifier: "not-email" }).success,
    ).toBe(false);
    expect(
      SignInRequestSchema.safeParse({
        identifier: "parent@example.com",
        parentId: "private",
      }).success,
    ).toBe(false);
  });

  it("requires a 6 digit code", () => {
    expect(VerifyCodeRequestSchema.safeParse({ code: "123456" }).success).toBe(
      true,
    );
    expect(VerifyCodeRequestSchema.safeParse({ code: "12345" }).success).toBe(
      false,
    );
    expect(
      VerifyCodeRequestSchema.safeParse({ code: "123456", extra: true })
        .success,
    ).toBe(false);
  });
});
