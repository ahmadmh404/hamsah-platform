import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const migrationsDir = resolve(process.cwd(), "migrations");

/**
 * Applies every tracked migration to a fresh disposable PostgreSQL-compatible
 * database, in journal order, so integration tests exercise the live schema.
 */
export async function applyAllMigrations(): Promise<PGlite> {
  const entryNames = await readdir(migrationsDir);
  const directories = entryNames
    .filter((name) => /^\d+_/.test(name))
    .sort((left, right) =>
      left.localeCompare(right, undefined, { numeric: true }),
    );
  const database = new PGlite();
  for (const directory of directories) {
    const sql = await readFile(
      resolve(migrationsDir, directory, "migration.sql"),
      "utf8",
    );
    await database.exec(sql.replaceAll("--> statement-breakpoint", ""));
  }
  return database;
}
