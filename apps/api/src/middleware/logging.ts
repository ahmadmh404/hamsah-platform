import { createMiddleware } from "hono/factory";
import type { Context } from "hono";

type Variables = {
  requestId: string;
};

declare module "hono" {
  interface ContextVariableMap {
    requestId: string;
  }
}

export function loggingMiddleware() {
  return createMiddleware(async (c, next) => {
    const requestId = crypto.randomUUID();
    c.set("requestId", requestId);
    const start = Date.now();

    await next();

    const duration = Date.now() - start;

    console.info(
      JSON.stringify({
        level: "request",
        requestId,
        operation: `${c.req.method} ${c.req.path}`,
        status: c.res.status,
        durationMs: duration,
      }),
    );
  });
}
