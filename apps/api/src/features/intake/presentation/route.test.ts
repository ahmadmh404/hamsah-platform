import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import {
  IntakeChildNotFoundError,
  IntakeRateLimitedError,
  type IntakeService,
} from "../application/intake";
import { createIntakeRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));

const childId = "123e4567-e89b-42d3-a456-426614174000";
const conversationId = "123e4567-e89b-42d3-a456-4266141740aa";
const basePath = `/api/children/${childId}`;

const fullDraft = {
  ageAtSituation: 4 as const,
  triggerContext: "sleep" as const,
  behaviorType: "stall_bedtime" as const,
  parentReactions: ["yelled" as const],
  safetySignals: ["none" as const],
};

const fullSubmit = { ...fullDraft, optionalNote: "  نص قصير  " };

function makeService(overrides: Partial<IntakeService> = {}): IntakeService {
  return {
    readDraft: vi.fn().mockResolvedValue(null),
    saveDraft: vi.fn().mockResolvedValue(undefined),
    deleteDraft: vi.fn().mockResolvedValue(undefined),
    submit: vi.fn().mockResolvedValue({
      conversationId,
      state: "safety_screening",
      next: "safety_screen",
      screening: { outcome: "passed" },
    }),
    ...overrides,
  };
}

function makeApp(service: IntakeService) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/children", createIntakeRoutes(service));
  return app;
}

const auth = { Authorization: "Bearer valid-token" };
const jsonHeaders = { ...auth, "Content-Type": "application/json" };

describe("intake routes", () => {
  process.env.CLERK_SECRET_KEY = "sk_test_fake";

  it("reads the draft and returns null when absent", async () => {
    const service = makeService({
      readDraft: vi.fn().mockResolvedValue({ ...fullDraft }),
    });
    const response = await makeApp(service).request(
      `${basePath}/intake-draft`,
      { headers: auth },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ draft: fullDraft });
    expect(service.readDraft).toHaveBeenCalledWith("clerk-user-1", childId);

    const empty = await makeApp(makeService()).request(
      `${basePath}/intake-draft`,
      { headers: auth },
    );
    expect(await empty.json()).toEqual({ draft: null });
  });

  it("rejects unknown draft query keys and bad ids with validation", async () => {
    const service = makeService();
    const badQuery = await makeApp(service).request(
      `${basePath}/intake-draft?parentId=private`,
      { headers: auth },
    );
    expect(badQuery.status).toBe(400);
    expect(await badQuery.json()).toMatchObject({
      error: { code: "validation" },
    });

    const badId = await makeApp(service).request(
      "/api/children/not-a-uuid/intake-draft",
      { headers: auth },
    );
    expect(badId.status).toBe(400);
    expect(service.readDraft).not.toHaveBeenCalled();
  });

  it("saves a strict draft and rejects an optionalNote key", async () => {
    const service = makeService();
    const saved = await makeApp(service).request(`${basePath}/intake-draft`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify(fullDraft),
    });
    expect(saved.status).toBe(200);
    expect(await saved.json()).toEqual({ ok: true });
    expect(service.saveDraft).toHaveBeenCalledWith(
      "clerk-user-1",
      childId,
      fullDraft,
    );

    for (const body of [
      JSON.stringify({ ...fullDraft, optionalNote: "secret" }),
      JSON.stringify({ ...fullDraft, extra: 1 }),
      JSON.stringify({ ...fullDraft, ageAtSituation: 6 }),
      JSON.stringify({
        ...fullDraft,
        parentReactions: ["nothing_yet", "yelled"],
      }),
    ]) {
      const response = await makeApp(service).request(
        `${basePath}/intake-draft`,
        { method: "PUT", headers: jsonHeaders, body },
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: "validation" },
      });
    }
  });

  it("deletes the draft idempotently and maps missing child to not_found", async () => {
    const service = makeService();
    const deleted = await makeApp(service).request(`${basePath}/intake-draft`, {
      method: "DELETE",
      headers: auth,
    });
    expect(deleted.status).toBe(200);
    expect(await deleted.json()).toEqual({ ok: true });

    const missing = makeService({
      deleteDraft: vi.fn().mockRejectedValue(new IntakeChildNotFoundError()),
    });
    const response = await makeApp(missing).request(
      `${basePath}/intake-draft`,
      { method: "DELETE", headers: auth },
    );
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      error: { code: "not_found" },
    });
  });

  it("submits the intake with the trimmed note and returns the handoff shape", async () => {
    const service = makeService();
    const response = await makeApp(service).request(`${basePath}/situations`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(fullSubmit),
    });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      conversationId,
      state: "safety_screening",
      next: "safety_screen",
    });
    expect(service.submit).toHaveBeenCalledWith(
      "clerk-user-1",
      childId,
      fullDraft,
      "نص قصير",
    );

    const noNote = makeService();
    await makeApp(noNote).request(`${basePath}/situations`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(fullDraft),
    });
    expect(noNote.submit).toHaveBeenCalledWith(
      "clerk-user-1",
      childId,
      fullDraft,
      null,
    );
  });

  it("rejects invalid submissions, unknown keys, and a mismatched context", async () => {
    const service = makeService();
    for (const body of [
      JSON.stringify({ ...fullSubmit, triggerContext: "food" }),
      JSON.stringify({ ...fullSubmit, parentReactions: [] }),
      JSON.stringify({
        ...fullSubmit,
        safetySignals: ["none", "someone_was_hurt"],
      }),
      JSON.stringify({ ...fullSubmit, optionalNote: "x".repeat(141) }),
      JSON.stringify({
        ...fullSubmit,
        parentReactions: ["nothing_yet", "hit"],
      }),
      JSON.stringify({ ...fullSubmit, extra: true }),
    ]) {
      const response = await makeApp(service).request(
        `${basePath}/situations`,
        { method: "POST", headers: jsonHeaders, body },
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: "validation" },
      });
    }
    expect(service.submit).not.toHaveBeenCalled();
  });

  it("maps rate limiting to the shared Arabic envelope and missing child to not_found", async () => {
    const limited = makeService({
      submit: vi.fn().mockRejectedValue(new IntakeRateLimitedError()),
    });
    const response = await makeApp(limited).request(`${basePath}/situations`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(fullDraft),
    });
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({
      error: { code: "rate_limited" },
    });

    const missing = makeService({
      submit: vi.fn().mockRejectedValue(new IntakeChildNotFoundError()),
    });
    const notFound = await makeApp(missing).request(`${basePath}/situations`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(fullDraft),
    });
    expect(notFound.status).toBe(404);
    expect(await notFound.json()).toMatchObject({
      error: { code: "not_found" },
    });
  });

  it("requires authentication on every intake route", async () => {
    const app = makeApp(makeService());
    for (const [method, path] of [
      ["GET", `${basePath}/intake-draft`],
      ["PUT", `${basePath}/intake-draft`],
      ["DELETE", `${basePath}/intake-draft`],
      ["POST", `${basePath}/situations`],
    ] as const) {
      const response = await app.request(path, { method });
      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({
        error: { code: "unauthenticated" },
      });
    }
  });
});
