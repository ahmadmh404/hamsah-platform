import { describe, expect, it } from "vitest";
import { Hono } from "hono";
import { corsMiddleware } from "./cors";

function appWithCors(nodeEnv: string | undefined) {
  const app = new Hono();
  const middleware = corsMiddleware({ NODE_ENV: nodeEnv });
  if (middleware) app.use("*", middleware);
  app.get("/ping", (c) => c.json({ ok: true }));
  app.options("/ping", (c) => c.body(null, 204));
  return app;
}

describe("corsMiddleware", () => {
  it("allows the local Expo web origin outside production", async () => {
    const response = await appWithCors("development").request("/ping", {
      headers: { Origin: "http://localhost:8081" },
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:8081",
    );
    expect(response.headers.get("Access-Control-Expose-Headers")).toBeNull();
  });

  it("answers the browser preflight for auth headers", async () => {
    const response = await appWithCors("development").request("/ping", {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:8081",
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "Authorization",
      },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:8081",
    );
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain(
      "GET",
    );
  });

  it("answers the browser preflight for the child delete gate header", async () => {
    const response = await appWithCors("development").request("/ping", {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:8081",
        "Access-Control-Request-Method": "DELETE",
        "Access-Control-Request-Headers": "authorization,x-gate-token",
      },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain(
      "DELETE",
    );
    expect(
      response.headers.get("Access-Control-Allow-Headers")?.toLowerCase(),
    ).toContain("x-gate-token");
  });

  it("allows the PUT preflight for the intake draft save", async () => {
    const response = await appWithCors("development").request("/ping", {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:8081",
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "authorization,content-type",
      },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain(
      "PUT",
    );
  });

  it("does not allow another origin and is disabled in production", async () => {
    const foreign = await appWithCors("development").request("/ping", {
      headers: { Origin: "http://evil.example" },
    });
    expect(foreign.headers.get("Access-Control-Allow-Origin")).toBeNull();

    const production = await appWithCors("production").request("/ping", {
      headers: { Origin: "http://localhost:8081" },
    });
    expect(production.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });
});
