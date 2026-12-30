import { describe, expect, it } from "vitest";
import { Hono } from "hono";
import {
  GateCooldownError,
  RateLimitedError,
  ValidationError,
} from "../errors";
import { errorHandler } from "./error";

function makeApp(error: Error) {
  const app = new Hono();
  app.onError(errorHandler);
  app.get("/boom", () => {
    throw error;
  });
  return app;
}

describe("errorHandler", () => {
  it("applies the cooldown header and fields for a gate cooldown error", async () => {
    const response = await makeApp(new GateCooldownError(17)).request("/boom");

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

  it("does not add a cooldown header to other rate limit errors", async () => {
    const response = await makeApp(new RateLimitedError()).request("/boom");

    expect(response.status).toBe(429);
    expect(response.headers.get("X-Gate-Cooldown-Seconds")).toBeNull();
    expect(await response.json()).toMatchObject({
      error: { code: "rate_limited" },
    });
  });

  it("returns the shared envelope and status for a validation error", async () => {
    const response = await makeApp(
      new ValidationError({ ageYears: "عمر غير مدعوم" }),
    ).request("/boom");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: "validation",
        message_ar: "بيانات غير صحيحة",
        fields: { ageYears: "عمر غير مدعوم" },
      },
    });
  });

  it("maps an unknown error to the generic internal envelope without leaking its message", async () => {
    const response = await makeApp(new Error("secret database detail")).request(
      "/boom",
    );

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: "internal", message_ar: "حدث خطأ غير متوقع" },
    });
    expect(JSON.stringify(body)).not.toContain("secret database detail");
  });
});
