import {
  GateChallengeCreateResponseSchema,
  GateChallengeParamsSchema,
  VerifyGateRequestSchema,
  VerifyGateResponseSchema,
} from "./schemas";

const challenge = {
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  prompt: "اضغط على الرقم أربعة وعشرين",
  choices: ["أربعة", "سبعة", "عشرة", "اثنا عشر", "خمسة عشر", "أربعة وعشرين"],
  attemptsRemaining: 3,
  cooldownSecondsRemaining: 0,
};

describe("parent gate contracts", () => {
  it("validates the challenge shape and rejects answer leaks", () => {
    expect(GateChallengeCreateResponseSchema.safeParse(challenge).success).toBe(
      true,
    );
    expect(
      GateChallengeCreateResponseSchema.safeParse({
        ...challenge,
        answerHash: "secret",
      }).success,
    ).toBe(false);
    expect(
      GateChallengeCreateResponseSchema.safeParse({
        ...challenge,
        choices: challenge.choices.slice(0, 5),
      }).success,
    ).toBe(false);
  });

  it("validates verify request bounds and strict params", () => {
    expect(VerifyGateRequestSchema.safeParse({ choiceIndex: 0 }).success).toBe(
      true,
    );
    expect(VerifyGateRequestSchema.safeParse({ choiceIndex: 5 }).success).toBe(
      true,
    );
    expect(VerifyGateRequestSchema.safeParse({ choiceIndex: 6 }).success).toBe(
      false,
    );
    expect(VerifyGateRequestSchema.safeParse({ choiceIndex: -1 }).success).toBe(
      false,
    );
    expect(
      VerifyGateRequestSchema.safeParse({ choiceIndex: 1, parentId: "x" })
        .success,
    ).toBe(false);
    expect(
      GateChallengeParamsSchema.safeParse({ challengeId: "not-a-uuid" })
        .success,
    ).toBe(false);
  });

  it("accepts each discriminated verify result and rejects mixed shapes", () => {
    expect(
      VerifyGateResponseSchema.safeParse({
        status: "passed",
        gateToken: "token",
        expiresAt: "2026-12-25T10:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(
      VerifyGateResponseSchema.safeParse({
        status: "wrong",
        challenge,
        attemptsRemaining: 2,
      }).success,
    ).toBe(true);
    expect(
      VerifyGateResponseSchema.safeParse({
        status: "locked",
        challenge,
        cooldownSecondsRemaining: 60,
      }).success,
    ).toBe(true);
    expect(
      VerifyGateResponseSchema.safeParse({
        status: "passed",
        challenge,
      }).success,
    ).toBe(false);
  });
});
