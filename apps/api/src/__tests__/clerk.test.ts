import { describe, it, expect } from "vitest";
import { clerkMiddleware } from "../middleware/clerk";
import { errorHandler } from "../middleware/error";
import { Hono } from "hono";

function makeApp() {
  const app = new Hono();
  app.use("*", clerkMiddleware());
  app.onError(errorHandler);
  app.get("/test", (c) => c.json({ ok: true }));
  return app;
}

describe("clerkMiddleware", () => {
  it("should create middleware function", () => {
    const middleware = clerkMiddleware();
    expect(typeof middleware).toBe("function");
  });

  it("returns 401 with unauthenticated code and Arabic message for missing auth header", async () => {
    const app = makeApp();

    const req = new Request("http://localhost/test", {
      method: "GET",
    });
    const res = await app.request(req);
    expect(res.status).toBe(401);
    const body = (await res.json()) as {
      error: { code: string; message_ar: string };
    };
    expect(body.error.code).toBe("unauthenticated");
    expect(body.error.message_ar).toBe("مطلوب تسجيل الدخول");
  });
});
