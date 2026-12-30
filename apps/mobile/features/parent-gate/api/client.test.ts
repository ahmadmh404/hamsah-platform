import { startGateChallenge, verifyGateChallenge } from "./client";

const challenge = {
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  prompt: "اضغط على الرقم ثلاثة",
  choices: ["a", "b", "c", "d", "e", "f"],
  attemptsRemaining: 3,
  cooldownSecondsRemaining: 0,
};

describe("parent gate API client", () => {
  const originalFetch = globalThis.fetch;
  const originalBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.EXPO_PUBLIC_API_BASE_URL = originalBaseUrl;
    jest.clearAllMocks();
  });

  it("creates a challenge", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => challenge,
    }) as jest.Mock;
    await expect(
      startGateChallenge(jest.fn().mockResolvedValue("token")),
    ).resolves.toEqual(challenge);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/gate/challenges",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("verifies a choice and returns the union", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        status: "passed",
        gateToken: "gate-token",
        expiresAt: "2026-12-25T10:05:00.000Z",
      }),
    }) as jest.Mock;
    await expect(
      verifyGateChallenge(
        jest.fn().mockResolvedValue("token"),
        challenge.challengeId,
        2,
      ),
    ).resolves.toMatchObject({ status: "passed", gateToken: "gate-token" });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `https://api.example.test/api/gate/challenges/${challenge.challengeId}/verify`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ choiceIndex: 2 }),
      }),
    );
  });

  it("surfaces gate_cooldown with the remaining seconds", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: {
          code: "gate_cooldown",
          message_ar: "يرجى الانتظار قبل المحاولة مرة أخرى",
          fields: { cooldownSecondsRemaining: "42" },
        },
      }),
    }) as jest.Mock;
    await expect(
      startGateChallenge(jest.fn().mockResolvedValue("token")),
    ).rejects.toMatchObject({
      code: "gate_cooldown",
      status: 429,
      fields: { cooldownSecondsRemaining: "42" },
    });
  });
});
