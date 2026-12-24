import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { HomeChildNotFoundError, type GetHome } from "../application/home";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import { createHomeRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));
function makeApp(getHome: GetHome) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/home", createHomeRoutes(getHome));
  return app;
}
const responseBody = {
  isFirstRun: true,
  selectedChildId: null,
  activeSituation: null,
  checkIn: null,
  recent: [],
};

describe("GET /api/home", () => {
  it("returns the strict first-run aggregate", async () => {
    process.env.CLERK_SECRET_KEY = "sk_test_fake";
    const getHome: GetHome = {
      execute: vi.fn().mockResolvedValue(responseBody),
    };
    const response = await makeApp(getHome).request("/api/home", {
      headers: { Authorization: "Bearer valid-token" },
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(responseBody);
    expect(getHome.execute).toHaveBeenCalledWith("clerk-user-1", undefined);
  });
  it("rejects unknown and malformed query values", async () => {
    process.env.CLERK_SECRET_KEY = "sk_test_fake";
    const getHome: GetHome = { execute: vi.fn() };
    for (const path of [
      "/api/home?parentId=private",
      "/api/home?childId=bad",
    ]) {
      const response = await makeApp(getHome).request(path, {
        headers: { Authorization: "Bearer valid-token" },
      });
      expect(response.status).toBe(400);
    }
    expect(getHome.execute).not.toHaveBeenCalled();
  });
  it("forwards a valid childId and maps unknown children to not_found", async () => {
    process.env.CLERK_SECRET_KEY = "sk_test_fake";
    const execute = vi.fn().mockResolvedValue(responseBody);
    const app = makeApp({ execute });
    const childId = "123e4567-e89b-42d3-a456-426614174000";
    const ok = await app.request(`/api/home?childId=${childId}`, {
      headers: { Authorization: "Bearer valid-token" },
    });
    expect(ok.status).toBe(200);
    expect(execute).toHaveBeenCalledWith("clerk-user-1", childId);

    execute.mockRejectedValueOnce(new HomeChildNotFoundError());
    const missing = await app.request(`/api/home?childId=${childId}`, {
      headers: { Authorization: "Bearer valid-token" },
    });
    expect(missing.status).toBe(404);
    expect(await missing.json()).toMatchObject({
      error: { code: "not_found" },
    });
  });
  it("returns the shared unauthenticated and generic internal envelopes", async () => {
    const unauthenticated = await makeApp({ execute: vi.fn() }).request(
      "/api/home",
    );
    expect(unauthenticated.status).toBe(401);
    process.env.CLERK_SECRET_KEY = "sk_test_fake";
    const failed = await makeApp({
      execute: () => Promise.reject(new Error("private DB detail")),
    }).request("/api/home", {
      headers: { Authorization: "Bearer valid-token" },
    });
    expect(failed.status).toBe(500);
    expect(await failed.json()).toEqual({
      error: { code: "internal", message_ar: "حدث خطأ غير متوقع" },
    });
  });
});
