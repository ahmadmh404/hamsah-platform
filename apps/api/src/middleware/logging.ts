import { createMiddleware } from "hono/factory";
import type { Context } from "hono";

type Variables = {
  requestId: string;
};

export function loggingMiddleware() {
  return createMiddleware(async (c, next) => {
    const requestId = crypto.randomUUID();
    c.set("requestId", requestId);
    const start = Date.now();

    await next();

    const duration = Date.now() - start;
    const userId = c.get("userId") ?? "anonymous";
    const sessionId = c.get("sessionId") ?? "none";

    console.info(
      JSON.stringify({
        level: "request",
        requestId,
        parentId: userId,
        sessionId,
        operation: `${c.req.method} ${c.req.path}`,
        status: c.res.status,
        durationMs: duration,
      }),
    );
  });
}
