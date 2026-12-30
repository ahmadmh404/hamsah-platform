import { HealthResponseSchema } from "./schemas";

describe("health contracts", () => {
  it("accepts the strict ok payload", () => {
    expect(
      HealthResponseSchema.safeParse({
        status: "ok",
        timestamp: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
  });

  it("rejects non ok status, bad timestamps, and unknown keys", () => {
    expect(
      HealthResponseSchema.safeParse({
        status: "down",
        timestamp: "2024-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
    expect(
      HealthResponseSchema.safeParse({ status: "ok", timestamp: "nope" })
        .success,
    ).toBe(false);
    expect(
      HealthResponseSchema.safeParse({
        status: "ok",
        timestamp: "2024-01-01T00:00:00.000Z",
        extra: true,
      }).success,
    ).toBe(false);
  });
});
