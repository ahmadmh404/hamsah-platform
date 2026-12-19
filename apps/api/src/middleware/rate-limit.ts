import { Context } from "hono";
import { createMiddleware } from "hono/factory";

const WINDOW_MS = 60_000;
const IP_LIMIT = 10;
const SESSION_LIMIT = 20;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const limits = new Map<string, RateLimitEntry>();

function getKey(c: Context): string {
  const userId = c.get("userId");
  if (userId) {
    return `session:${userId}`;
  }
  const ip =
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ||
    c.req.header("X-Real-IP") ||
    "unknown";
  return `ip:${ip}`;
}

export function rateLimitMiddleware() {
  return createMiddleware(async (c, next) => {
    const key = getKey(c);
    const now = Date.now();
    const entry = limits.get(key);

    if (entry) {
      if (now < entry.resetAt) {
        if (
          entry.count >= (key.startsWith("session:") ? SESSION_LIMIT : IP_LIMIT)
        ) {
          return c.json(
            {
              error: {
                code: "rate_limited",
                message_ar: "تم تجاوزlimit المحاولات",
              },
            },
            429,
          );
        }
        entry.count++;
      } else {
        limits.set(key, { count: 1, resetAt: now + WINDOW_MS });
      }
    } else {
      limits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    }

    await next();
  });
}
