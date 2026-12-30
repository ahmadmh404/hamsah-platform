import { describe, expect, it } from "vitest";
import {
  AgeOutOfScopeError,
  ConflictError,
  GateCooldownError,
  GateRequiredError,
  InternalServerError,
  NotFoundError,
  RateLimitedError,
  UnauthenticatedError,
  ValidationError,
} from "../errors";

describe("API error classes", () => {
  it("creates a validation error with field details", () => {
    const error = new ValidationError({ firstName: "مطلوب" });

    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("validation");
    expect(error.status).toBe(400);
    expect(error.name).toBe("ValidationError");
    expect(error.messageAr).toBe("بيانات غير صحيحة");
    expect(error.fields).toEqual({ firstName: "مطلوب" });
  });

  it("creates entity and conflict errors", () => {
    expect(new NotFoundError().status).toBe(404);
    expect(new ConflictError().code).toBe("conflict");
  });

  it("keeps error fields immutable after construction", () => {
    const error = new ValidationError({ ageYears: "عمر غير مدعوم" });

    expect(error.fields).toEqual({ ageYears: "عمر غير مدعوم" });
    expect(error.message).toBe("بيانات غير صحيحة");
  });

  it("maps all documented error codes to status codes", () => {
    const cases = [
      [new UnauthenticatedError(), "unauthenticated", 401],
      [new AgeOutOfScopeError(), "age_out_of_scope", 400],
      [new GateRequiredError(), "gate_required", 403],
      [new GateCooldownError(12), "gate_cooldown", 429],
      [new RateLimitedError(), "rate_limited", 429],
      [new InternalServerError(), "internal", 500],
    ] as const;

    for (const [error, code, status] of cases) {
      expect(error.code).toBe(code);
      expect(error.status).toBe(status);
    }
  });

  it("carries the remaining cooldown seconds as a field", () => {
    const error = new GateCooldownError(42);
    expect(error.cooldownSecondsRemaining).toBe(42);
    expect(error.fields).toEqual({ cooldownSecondsRemaining: "42" });
  });

  it("exposes the cooldown seconds as a response header only on the cooldown error", () => {
    expect(new GateCooldownError(42).responseHeaders()).toEqual({
      "X-Gate-Cooldown-Seconds": "42",
    });
    expect(new ValidationError().responseHeaders()).toEqual({});
    expect(new RateLimitedError().responseHeaders()).toEqual({});
  });

  it("keeps a zero cooldown header explicit rather than dropping it", () => {
    expect(new GateCooldownError(0).responseHeaders()).toEqual({
      "X-Gate-Cooldown-Seconds": "0",
    });
  });
});
