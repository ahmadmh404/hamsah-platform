import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import {
  SafetyConversationNotFoundError,
  SafetyConversationNotSupportableError,
  type SafetyService,
} from "../application/safety";
import { createSafetyRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));

process.env.CLERK_SECRET_KEY = "sk_test_fake";

const conversationId = "123e4567-e89b-42d3-a456-4266141740aa";
const resource = {
  id: "123e4567-e89b-42d3-a456-426614174002",
  label: "خط المساعدة",
  contactType: "phone" as const,
  value: "12345",
  regionCode: "SY",
};
const read = {
  conversationId,
  childId: "123e4567-e89b-42d3-a456-426614174000",
  state: "redirected" as const,
  safetyOutcome: "redirected" as const,
  reasonCategory: "safety_concern" as const,
  messageTemplateId: "safety_concern_v1",
  resources: [resource],
  canEditAnswers: true,
  childFirstName: "ليلى",
};
const card = {
  conversationId,
  reasonCategory: "safety_concern" as const,
  messageTemplateId: "safety_concern_v1",
  resources: [resource],
  canEditAnswers: true,
};

function makeService(overrides: Partial<SafetyService> = {}): SafetyService {
  return {
    readSafety: vi.fn().mockResolvedValue(read),
    readSupportCard: vi.fn().mockResolvedValue(card),
    ...overrides,
  };
}

function makeApp(service: SafetyService) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/situations", createSafetyRoutes(service));
  return app;
}

const auth = { Authorization: "Bearer valid-token" };
const path = `/api/situations/${conversationId}`;

describe("safety routes", () => {
  it("returns the safety read and passes the authenticated user id (AC-8)", async () => {
    const service = makeService();
    const response = await makeApp(service).request(path, { headers: auth });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(read);
    expect(service.readSafety).toHaveBeenCalledWith(
      "clerk-user-1",
      conversationId,
    );
  });

  it("returns the support card on the OP-11 route (AC-9)", async () => {
    const service = makeService();
    const response = await makeApp(service).request(`${path}/support`, {
      headers: auth,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(card);
    expect(service.readSupportCard).toHaveBeenCalledWith(
      "clerk-user-1",
      conversationId,
    );
  });

  it("maps a foreign or unknown conversation to not_found on both routes (AC-8, AC-9)", async () => {
    const service = makeService({
      readSafety: vi
        .fn()
        .mockRejectedValue(new SafetyConversationNotFoundError()),
      readSupportCard: vi
        .fn()
        .mockRejectedValue(new SafetyConversationNotFoundError()),
    });
    for (const route of [path, `${path}/support`]) {
      const response = await makeApp(service).request(route, { headers: auth });
      expect(response.status).toBe(404);
      expect(await response.json()).toMatchObject({
        error: { code: "not_found" },
      });
    }
  });

  it("maps a not supportable conversation to not_found on the support route (AC-9)", async () => {
    const service = makeService({
      readSupportCard: vi
        .fn()
        .mockRejectedValue(new SafetyConversationNotSupportableError()),
    });
    const response = await makeApp(service).request(`${path}/support`, {
      headers: auth,
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      error: { code: "not_found" },
    });
  });

  it("rejects a bad id and unknown query keys with validation (AC-8)", async () => {
    const service = makeService();
    const badId = await makeApp(service).request("/api/situations/not-a-uuid", {
      headers: auth,
    });
    expect(badId.status).toBe(400);
    expect(await badId.json()).toMatchObject({ error: { code: "validation" } });

    const badQuery = await makeApp(service).request(`${path}?parentId=x`, {
      headers: auth,
    });
    expect(badQuery.status).toBe(400);
    expect(service.readSafety).not.toHaveBeenCalled();
  });

  it("requires authentication on both routes (AC-8, AC-9)", async () => {
    const app = makeApp(makeService());
    for (const route of [path, `${path}/support`]) {
      const response = await app.request(route);
      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({
        error: { code: "unauthenticated" },
      });
    }
  });
});
