import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import {
  GateChallengeNotFoundError,
  GateCooldownActiveError,
  type ParentGateService,
} from "../application/parent-gate";
import { createParentGateRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));

const challenge = {
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  prompt: "اضغط على الرقم ثلاثة وعشرين",
  choices: ["ثلاثة", "أربعة", "عشرة", "خمسة عشر", "عشرون", "ثلاثة وعشرون"],
  attemptsRemaining: 3,
  cooldownSecondsRemaining: 0,
};

function makeService(
  overrides: Partial<ParentGateService> = {},
): ParentGateService {
  return {
    start: vi.fn().mockResolvedValue(challenge),
    verify: vi.fn().mockResolvedValue({
      status: "passed",
      gateToken: "token",
      expiresAt: "2026-12-25T10:00:00.000Z",
    }),
    ...overrides,
  };
}

function makeApp(service: ParentGateService) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/gate", createParentGateRoutes(service));
  return app;
}

const auth = { Authorization: "Bearer valid-token" };
const jsonHeaders = { ...auth, "Content-Type": "application/json" };

describe("parent gate routes", () => {
  process.env.CLERK_SECRET_KEY = "sk_test_fake";

  it("issues a challenge without exposing the answer", async () => {
    const response = await makeApp(makeService()).request(
      "/api/gate/challenges",
      { method: "POST", headers: auth },
    );
    expect(response.status).toBe(201);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual(challenge);
    expect(body).not.toHaveProperty("answerHash");
    expect(body).not.toHaveProperty("parentId");
  });

  it("maps cooldown to 429 gate_cooldown with remaining seconds through the shared error class", async () => {
    const service = makeService({
      start: vi.fn().mockRejectedValue(new GateCooldownActiveError(42)),
    });
    const response = await makeApp(service).request("/api/gate/challenges", {
      method: "POST",
      headers: auth,
    });
    expect(response.status).toBe(429);
    expect(response.headers.get("X-Gate-Cooldown-Seconds")).toBe("42");
    expect(await response.json()).toEqual({
      error: {
        code: "gate_cooldown",
        message_ar: "يرجى الانتظار قبل المحاولة مرة أخرى",
        fields: { cooldownSecondsRemaining: "42" },
      },
    });
  });

  it("maps cooldown on verify to the same 429 envelope", async () => {
    const service = makeService({
      verify: vi.fn().mockRejectedValue(new GateCooldownActiveError(17)),
    });
    const response = await makeApp(service).request(
      "/api/gate/challenges/123e4567-e89b-42d3-a456-426614174000/verify",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ choiceIndex: 0 }),
      },
    );
    expect(response.status).toBe(429);
    expect(response.headers.get("X-Gate-Cooldown-Seconds")).toBe("17");
    expect(await response.json()).toEqual({
      error: {
        code: "gate_cooldown",
        message_ar: "يرجى الانتظار قبل المحاولة مرة أخرى",
        fields: { cooldownSecondsRemaining: "17" },
      },
    });
  });

  it("validates verify payload and returns the result union", async () => {
    const service = makeService();
    const invalid = await makeApp(service).request(
      "/api/gate/challenges/123e4567-e89b-42d3-a456-426614174000/verify",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ choiceIndex: 6 }),
      },
    );
    expect(invalid.status).toBe(400);

    const wrong = await makeApp(
      makeService({
        verify: vi.fn().mockResolvedValue({
          status: "wrong",
          challenge,
          attemptsRemaining: 2,
        }),
      }),
    ).request(
      "/api/gate/challenges/123e4567-e89b-42d3-a456-426614174000/verify",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ choiceIndex: 1 }),
      },
    );
    expect(wrong.status).toBe(200);
    expect(await wrong.json()).toEqual({
      status: "wrong",
      challenge,
      attemptsRemaining: 2,
    });
    expect(service.verify).not.toHaveBeenCalled();
  });

  it("maps unknown challenges to not_found", async () => {
    const service = makeService({
      verify: vi.fn().mockRejectedValue(new GateChallengeNotFoundError()),
    });
    const response = await makeApp(service).request(
      "/api/gate/challenges/123e4567-e89b-42d3-a456-426614174000/verify",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ choiceIndex: 0 }),
      },
    );
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      error: { code: "not_found" },
    });
  });

  it("requires authentication", async () => {
    const response = await makeApp(makeService()).request(
      "/api/gate/challenges",
      { method: "POST" },
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "unauthenticated" },
    });
  });
});
