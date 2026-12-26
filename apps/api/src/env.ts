import { config } from "dotenv";

// The db module already loads `.env.local`; loading it here too makes the
// startup check work standalone and in every import order.
config({ path: ".env.local" });

/**
 * Fails fast at startup when a required server secret is missing, so a
 * missing secret is a loud boot error instead of a per-request 500.
 */
export function assertServerEnv(env: NodeJS.ProcessEnv = process.env): void {
  const missing: string[] = [];
  if (!env.DATABASE_URL) missing.push("DATABASE_URL");
  if (!env.CLERK_SECRET_KEY) missing.push("CLERK_SECRET_KEY");
  if (!env.GATE_TOKEN_SECRET) missing.push("GATE_TOKEN_SECRET");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Set them in apps/api/.env.local.`,
    );
  }
}
