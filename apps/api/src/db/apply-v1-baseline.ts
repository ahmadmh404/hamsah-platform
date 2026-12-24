import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { config } from "dotenv";
import { Client } from "pg";

const CHECK_ONLY = process.argv.includes("--check-only");

config({ path: ".env.local" });

const databaseUrl = process.env.DATABASE_URL;
const expectedDatabase = process.env.HAMSA_EXPECTED_DATABASE;
const expectedHost = process.env.HAMSA_EXPECTED_HOST;
const expectedProject = process.env.HAMSA_EXPECTED_NEON_PROJECT;
const expectedBranch = process.env.HAMSA_EXPECTED_NEON_BRANCH;
const confirmation = process.env.HAMSA_ALLOW_DESTRUCTIVE_RESET;

async function main(): Promise<void> {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Configure apps/api/.env.local.");
  }
  if (
    !expectedDatabase ||
    !expectedHost ||
    !expectedProject ||
    !expectedBranch
  ) {
    throw new Error(
      "Set HAMSA_EXPECTED_DATABASE, HAMSA_EXPECTED_HOST, HAMSA_EXPECTED_NEON_PROJECT, and HAMSA_EXPECTED_NEON_BRANCH after verifying Neon Console.",
    );
  }
  if (!CHECK_ONLY && confirmation !== "replace-legacy-schema-with-v1") {
    throw new Error(
      "Set HAMSA_ALLOW_DESTRUCTIVE_RESET=replace-legacy-schema-with-v1 only after credential rotation, target verification, and backup review.",
    );
  }
  if (!CHECK_ONLY && process.env.HAMSA_CREDENTIALS_ROTATED !== "true") {
    throw new Error(
      "Set HAMSA_CREDENTIALS_ROTATED=true only after exposed credentials have been revoked and replaced.",
    );
  }
  if (!CHECK_ONLY && process.env.HAMSA_BACKUP_CONFIRMED !== "true") {
    throw new Error(
      "Set HAMSA_BACKUP_CONFIRMED=true after confirming the backup/retention decision.",
    );
  }

  const target = new URL(databaseUrl);
  const targetDatabase = decodeURIComponent(target.pathname.replace(/^\//, ""));
  if (
    target.hostname !== expectedHost ||
    targetDatabase !== expectedDatabase ||
    !target.hostname.includes(expectedProject) ||
    !target.hostname.includes(expectedBranch)
  ) {
    throw new Error(
      "Configured DATABASE_URL does not match all independently verified target identifiers.",
    );
  }

  if (CHECK_ONLY) {
    console.log(
      JSON.stringify(
        {
          checkOnly: true,
          targetMatches: true,
          database: targetDatabase,
          host: target.hostname,
          project: expectedProject,
          branch: expectedBranch,
          destructiveConfirmationRequired: true,
        },
        null,
        2,
      ),
    );
    return;
  }

  await applyBaseline(target, targetDatabase, expectedProject, expectedBranch);
}

async function applyBaseline(
  target: URL,
  targetDatabase: string,
  expectedProject: string,
  expectedBranch: string,
): Promise<void> {
  const migrationPath = resolve(
    process.cwd(),
    "migrations/20261219150402_model_v1_baseline/migration.sql",
  );
  const originalMigrationSql = await readFile(migrationPath, "utf8");
  const migrationSql = originalMigrationSql.replaceAll(
    "--> statement-breakpoint",
    "",
  );
  const client = new Client({ connectionString: target.toString() });

  await client.connect();
  try {
    const identity = await client.query<{
      database_name: string;
      server_address: string;
      server_port: number;
      current_user: string;
    }>(
      "SELECT current_database() AS database_name, inet_server_addr()::text AS server_address, inet_server_port() AS server_port, current_user",
    );
    const actual = identity.rows[0];
    if (
      !actual ||
      actual.database_name !== expectedDatabase ||
      target.hostname !== expectedHost
    ) {
      throw new Error(
        "Connected database identity did not match expected target.",
      );
    }

    const before = await client.query<{ schema_name: string; name: string }>(
      "SELECT 'table' AS schema_name, tablename AS name FROM pg_tables WHERE schemaname = 'public' UNION ALL SELECT 'type' AS schema_name, typname AS name FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' AND t.typtype = 'e' ORDER BY schema_name, name",
    );
    const currentMigrationTables = await client.query<{
      schema_name: string;
      table_name: string;
    }>(
      "SELECT table_schema AS schema_name, table_name FROM information_schema.tables WHERE table_name IN ('__drizzle_migrations', 'drizzle_migrations')",
    );
    if (currentMigrationTables.rowCount) {
      throw new Error(
        "A Drizzle migration table already exists. Refusing the baseline reset helper; reconcile migration history explicitly first.",
      );
    }
    const resetSafetyFlags = [
      "HAMSA_ALLOW_DESTRUCTIVE_RESET",
      "HAMSA_CREDENTIALS_ROTATED",
      "HAMSA_BACKUP_CONFIRMED",
    ];
    if (resetSafetyFlags.some((key) => !process.env[key])) {
      throw new Error(
        "A reset safety flag is missing; no database changes were made.",
      );
    }
    const confirmationText = `REPLACE ${actual.database_name} ON ${target.hostname} (${expectedProject}/${expectedBranch})`;
    if (process.env.HAMSA_RESET_CONFIRMATION !== confirmationText) {
      throw new Error(
        `Set HAMSA_RESET_CONFIRMATION to exactly: ${confirmationText}`,
      );
    }
    console.log(
      JSON.stringify(
        {
          operation: "replace-public-schema-with-v1-baseline",
          database: actual.database_name,
          host: target.hostname,
          serverAddress: actual.server_address,
          serverPort: actual.server_port,
          role: actual.current_user,
          expectedProject,
          expectedBranch,
          existingPublicObjects: before.rows,
          existingMigrationTables: currentMigrationTables.rows,
        },
        null,
        2,
      ),
    );

    await client.query("BEGIN");
    try {
      await client.query("DROP SCHEMA public CASCADE");
      await client.query("CREATE SCHEMA public");
      await client.query("GRANT ALL ON SCHEMA public TO CURRENT_USER");
      await client.query("GRANT ALL ON SCHEMA public TO public");
      await client.query(migrationSql);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }

    const tables = await client.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name",
    );
    const enums = await client.query<{ type_name: string; labels: string[] }>(
      "SELECT t.typname AS type_name, array_agg(e.enumlabel ORDER BY e.enumsortorder) AS labels FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' GROUP BY t.typname ORDER BY t.typname",
    );
    const constraints = await client.query<{ count: string }>(
      "SELECT count(*)::text AS count FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE n.nspname = 'public'",
    );

    const indexes = await client.query<{ count: string }>(
      "SELECT count(*)::text AS count FROM pg_indexes WHERE schemaname = 'public'",
    );
    const expectedTables = [
      "check_ins",
      "children",
      "content_entries",
      "conversations",
      "gate_challenges",
      "intake_drafts",
      "parent_gate_state",
      "parent_gate_tokens",
      "parents",
      "story_assets",
      "support_resources",
    ];
    const expectedEnumCount = 17;
    if (
      JSON.stringify(tables.rows.map(({ table_name }) => table_name)) !==
        JSON.stringify(expectedTables) ||
      enums.rowCount !== expectedEnumCount ||
      Number(constraints.rows[0]?.count ?? 0) < 20 ||
      Number(indexes.rows[0]?.count ?? 0) < 4
    ) {
      throw new Error(
        "Post-reset schema verification failed; inspect the output.",
      );
    }

    console.log(
      JSON.stringify(
        {
          verified: true,
          tables: tables.rows.map(({ table_name }) => table_name),
          enums: enums.rows,
          constraintCount: constraints.rows[0]?.count,
          indexCount: indexes.rows[0]?.count,
        },
        null,
        2,
      ),
    );
  } finally {
    await client.end();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
