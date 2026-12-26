import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import type {
  ParentSettingsRecord,
  SettingsService,
} from "../application/settings";
import { createSettingsRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));

const record: ParentSettingsRecord = {
  email: "parent@hamsah.app",
  theme: "system",
  reminderEnabled: true,
  reminderChannel: "local",
  quietStart: "21:00",
  quietEnd: "08:00",
};

const responseBody = {
  account: { email: "parent@hamsah.app" },
  theme: "system",
  reminders: {
    checkInReminderEnabled: true,
    channel: "local",
    quietHours: { start: "21:00", end: "08:00" },
  },
};

function makeApp(service: SettingsService) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/settings", createSettingsRoutes(service));
  return app;
}

const auth = { Authorization: "Bearer valid-token" };
const jsonHeaders = { ...auth, "Content-Type": "application/json" };

function makeService(
  overrides: Partial<SettingsService> = {},
): SettingsService {
  return {
    get: vi.fn().mockResolvedValue(record),
    update: vi.fn().mockResolvedValue(record),
    ...overrides,
  };
}

describe("settings routes", () => {
  process.env.CLERK_SECRET_KEY = "sk_test_fake";

  it("returns the strict settings shape", async () => {
    const response = await makeApp(makeService()).request("/api/settings", {
      headers: auth,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(responseBody);
  });

  it("rejects unknown query keys", async () => {
    const response = await makeApp(makeService()).request(
      "/api/settings?parentId=private",
      { headers: auth },
    );
    expect(response.status).toBe(400);
  });

  it("accepts a strict partial patch and rejects empty or unknown payloads", async () => {
    const service = makeService();
    const patched = await makeApp(service).request("/api/settings", {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ theme: "dark" }),
    });
    expect(patched.status).toBe(200);
    expect(service.update).toHaveBeenCalledWith("clerk-user-1", {
      theme: "dark",
    });

    for (const body of [
      "{}",
      JSON.stringify({ parentId: "private" }),
      JSON.stringify({ reminders: {} }),
      JSON.stringify({ reminders: { channel: "push" } }),
      JSON.stringify({
        reminders: { quietHours: { start: "21:00", end: "21:00" } },
      }),
    ]) {
      const response = await makeApp(service).request("/api/settings", {
        method: "PATCH",
        headers: jsonHeaders,
        body,
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: "validation" },
      });
    }
  });

  it("requires authentication", async () => {
    const response = await makeApp(makeService()).request("/api/settings");
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "unauthenticated" },
    });
  });
});
