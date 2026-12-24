import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ClerkUserId, HomeRepository } from "../application/home";
import { relations } from "../../../db/schema/relations";
import { createHomeRepository } from "./repository";

let pg: PGlite;
let repository: HomeRepository;

beforeAll(async () => {
  pg = new PGlite();
  const migration = await readFile(
    resolve(
      process.cwd(),
      "migrations/20261219150402_model_v1_baseline/migration.sql",
    ),
    "utf8",
  );
  await pg.exec(migration.replaceAll("--> statement-breakpoint", ""));
  const database = drizzle({ client: pg, relations } as never);
  repository = createHomeRepository(
    database as unknown as Parameters<typeof createHomeRepository>[0],
  );
}, 30000);

afterAll(async () => {
  await pg.close();
});

describe("HomeRepository", () => {
  it("idempotently ensures one parent and scopes child existence to that parent", async () => {
    const first = await repository.ensureParentForClerkUser(
      "clerk-user-a" as ClerkUserId,
    );
    const second = await repository.ensureParentForClerkUser(
      "clerk-user-a" as ClerkUserId,
    );
    expect(second).toBe(first);
    expect(await repository.hasChildren(first)).toBe(false);
    await pg.query(
      "INSERT INTO children (parent_id, age_years) VALUES ($1, 4)",
      [first],
    );
    expect(await repository.hasChildren(first)).toBe(true);
    const other = await repository.ensureParentForClerkUser(
      "clerk-user-b" as ClerkUserId,
    );
    expect(await repository.hasChildren(other)).toBe(false);
  });

  it("converges concurrent first requests on one parent", async () => {
    const parents = await Promise.all(
      Array.from({ length: 8 }, () =>
        repository.ensureParentForClerkUser(
          "clerk-user-concurrent" as ClerkUserId,
        ),
      ),
    );
    expect(new Set(parents).size).toBe(1);
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM parents WHERE clerk_user_id = $1",
      ["clerk-user-concurrent"],
    );
    expect(rows.rows[0]?.count).toBe(1);
  });
});
