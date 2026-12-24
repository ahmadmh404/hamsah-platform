import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import type { ChildrenService } from "../application/children";
import {
  ChildLimitReachedError,
  DeleteAuthorizationRequiredError,
} from "../application/children";
import { clerkMiddleware } from "../../../middleware/clerk";
import { errorHandler } from "../../../middleware/error";
import { createChildrenRoutes } from "./route";

vi.mock("@clerk/backend", () => ({
  verifyToken: vi
    .fn()
    .mockResolvedValue({ sub: "clerk-user-1", sid: "session-1" }),
}));

const child = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
  gender: "girl" as const,
};

function makeService(
  overrides: Partial<ChildrenService> = {},
): ChildrenService {
  return {
    list: vi.fn().mockResolvedValue([]),
    get: vi.fn().mockResolvedValue(child),
    create: vi.fn().mockResolvedValue(child),
    update: vi.fn().mockResolvedValue(child),
    delete: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

function makeApp(service: ChildrenService) {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.route("/api/children", createChildrenRoutes(service));
  return app;
}

const auth = { Authorization: "Bearer valid-token" };
const jsonHeaders = { ...auth, "Content-Type": "application/json" };

describe("children routes", () => {
  process.env.CLERK_SECRET_KEY = "sk_test_fake";

  it("lists children with a strict allow-list response", async () => {
    const service = makeService({
      list: vi.fn().mockResolvedValue([child]),
    });
    const response = await makeApp(service).request("/api/children", {
      headers: auth,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      items: [
        {
          childId: child.childId,
          firstName: child.firstName,
          ageYears: child.ageYears,
        },
      ],
    });
    expect(service.list).toHaveBeenCalledWith("clerk-user-1");
  });

  it("rejects unknown query keys and invalid create payloads", async () => {
    const service = makeService();
    const badQuery = await makeApp(service).request(
      "/api/children?parentId=private",
      { headers: auth },
    );
    expect(badQuery.status).toBe(400);

    const badBody = await makeApp(service).request("/api/children", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ ageYears: 6, parentId: "private" }),
    });
    expect(badBody.status).toBe(400);
    expect(await badBody.json()).toMatchObject({
      error: { code: "validation" },
    });
    expect(service.create).not.toHaveBeenCalled();
  });

  it("creates a child and maps the cap to conflict", async () => {
    const service = makeService();
    const created = await makeApp(service).request("/api/children", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ firstName: "  ليلى  ", ageYears: 4 }),
    });
    expect(created.status).toBe(201);
    expect(service.create).toHaveBeenCalledWith("clerk-user-1", {
      firstName: "ليلى",
      ageYears: 4,
      gender: null,
    });

    vi.mocked(service.create).mockRejectedValueOnce(
      new ChildLimitReachedError(),
    );
    const conflict = await makeApp(service).request("/api/children", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ ageYears: 4 }),
    });
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({
      error: {
        code: "conflict",
        message_ar: "لا يمكن إضافة أكثر من خمسة أطفال",
      },
    });
  });

  it("maps missing or foreign children to the same not_found response", async () => {
    const service = makeService({
      get: vi.fn().mockResolvedValue(null),
      update: vi.fn().mockResolvedValue(null),
    });
    const app = makeApp(service);
    const fetched = await app.request(`/api/children/${child.childId}`, {
      headers: auth,
    });
    expect(fetched.status).toBe(404);
    const patched = await app.request(`/api/children/${child.childId}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ firstName: "نور" }),
    });
    expect(patched.status).toBe(404);
    expect(await patched.json()).toEqual(await fetched.json());
  });

  it("requires a valid gate token for deletion and returns only ok", async () => {
    const service = makeService();
    const app = makeApp(service);

    vi.mocked(service.delete).mockRejectedValueOnce(
      new DeleteAuthorizationRequiredError(),
    );
    const gated = await app.request(`/api/children/${child.childId}`, {
      method: "DELETE",
      headers: { ...auth, "X-Gate-Token": "expired" },
    });
    expect(gated.status).toBe(403);
    expect(await gated.json()).toMatchObject({
      error: { code: "gate_required" },
    });

    vi.mocked(service.delete).mockResolvedValueOnce(true);
    const deleted = await app.request(`/api/children/${child.childId}`, {
      method: "DELETE",
      headers: { ...auth, "X-Gate-Token": "valid" },
    });
    expect(deleted.status).toBe(200);
    expect(await deleted.json()).toEqual({ ok: true });
    expect(service.delete).toHaveBeenCalledWith(
      "clerk-user-1",
      child.childId,
      "valid",
    );
  });

  it("returns the shared unauthenticated envelope", async () => {
    const response = await makeApp(makeService()).request("/api/children");
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "unauthenticated" },
    });
  });
});
