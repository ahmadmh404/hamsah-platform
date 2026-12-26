import { describe, expect, it } from "vitest";
import { assertServerEnv } from "./env";

describe("assertServerEnv", () => {
  it("passes when all required secrets are set", () => {
    expect(() =>
      assertServerEnv({
        DATABASE_URL: "postgresql://localhost/hamsa",
        CLERK_SECRET_KEY: "sk_test",
        GATE_TOKEN_SECRET: "gate-secret",
      }),
    ).not.toThrow();
  });

  it("names every missing required secret", () => {
    expect(() => assertServerEnv({})).toThrow(
      "Missing required environment variables: DATABASE_URL, CLERK_SECRET_KEY, GATE_TOKEN_SECRET",
    );
    expect(() =>
      assertServerEnv({
        DATABASE_URL: "postgresql://localhost/hamsa",
        CLERK_SECRET_KEY: "sk_test",
      }),
    ).toThrow("GATE_TOKEN_SECRET");
  });
});
