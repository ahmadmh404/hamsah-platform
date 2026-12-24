import { createMiddleware } from "hono/factory";
import { verifyToken } from "@clerk/backend";
import type { Context } from "hono";
import { UnauthenticatedError } from "../errors";

type AuthVariables = {
  userId: string;
  sessionId: string;
  orgId: string | null;
};
type AuthEnvironment = { Variables: AuthVariables };

declare module "hono" {
  interface ContextVariableMap {
    userId: string;
    sessionId: string;
    orgId: string | null;
  }
}

export function clerkMiddleware() {
  return createMiddleware<AuthEnvironment, string>(async (c, next) => {
    const authHeader = c.req.header("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthenticatedError();
    }

    const token = authHeader.slice(7);
    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!secretKey) {
      throw new Error("CLERK_SECRET_KEY not configured");
    }

    try {
      const payload = await verifyToken(token, { secretKey });

      c.set("userId", payload.sub);
      c.set("sessionId", payload.sid);
      c.set("orgId", payload.org_id ?? null);
    } catch {
      throw new UnauthenticatedError("الجلسة غير صالحة أو منتهية");
    }

    await next();
  });
}

export function getAuth(c: Context) {
  return {
    userId: c.get("userId"),
    sessionId: c.get("sessionId"),
    orgId: c.get("orgId"),
  };
}
