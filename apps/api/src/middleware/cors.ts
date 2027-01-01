import { cors } from "hono/cors";

/**
 * Local Expo web dev origin. Only allowed outside production so a local
 * browser test never widens the deployed API's audience.
 */
export const DEV_CORS_ORIGINS = ["http://localhost:8081"] as const;

export interface CorsEnv {
  readonly NODE_ENV?: string;
}

export function corsMiddleware(env: CorsEnv = process.env) {
  if (env.NODE_ENV === "production") return null;

  return cors({
    origin: [...DEV_CORS_ORIGINS],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Gate-Token"],
    credentials: false,
    maxAge: 600,
  });
}
