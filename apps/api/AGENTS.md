# API Service (Hono)

## Overview

The API is a Hono service with Zod validation, verifying Clerk sessions on every request using @clerk/backend. It uses Neon Postgres with Drizzle ORM for data persistence and Mux for video asset management. Hosted on Vercel.

## Key files

| File                              | Owns                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| src/index.ts                      | Hono app entry, middleware, routing                                                 |
| src/middleware/clerk.ts           | Clerk JWT verification on every request                                             |
| src/middleware/error.ts           | Standardized error response envelope                                                |
| src/middleware/rate-limit.ts      | Per-session and per-IP rate limiting on Hono middleware                             |
| src/middleware/logging.ts         | Structured logging middleware (request id, parent id, operation name, status)       |
| src/routes/health.ts              | Health check endpoint                                                               |
| src/delivery/<feature>/route.ts   | Delivery layer: route handlers, Zod validation, call services                       |
| src/services/<feature>/service.ts | Services layer: domain logic, pure where possible                                   |
| src/data/<feature>/repository.ts  | Data layer: Drizzle repositories, every function takes parentId                     |
| src/db/index.ts                   | Drizzle client with Neon Postgres pool                                              |
| src/db/schema/index.ts            | Database schema (parents, children, situations, guidance, gate, check-ins, content) |
| drizzle.config.ts                 | Drizzle Kit configuration                                                           |
| vercel.json                       | Vercel deployment config (region pinning)                                           |

## Commands

```bash
# Dev server (with hot reload)
pnpm --filter @hamsa/api dev

# Build
pnpm --filter @hamsa/api build

# Typecheck
pnpm --filter @hamsa/api typecheck

# Lint
pnpm --filter @hamsa/api lint

# Test
pnpm --filter @hamsa/api test

# Database generate migrations
pnpm --filter @hamsa/api db:generate

# Database push schema
pnpm --filter @hamsa/api db:push

# Database studio
pnpm --filter @hamsa/api db:studio
```

## Conventions

- Hono with @hono/zod-validator for request validation
- Clerk session verification on every request via @clerk/backend
- Neon Postgres (serverless) with Drizzle ORM
- Mux for video assets and signed playback tokens
- Standardized JSON error envelope: `{ error: { code, message_ar, fields? } }`
- Drizzle schema with cascade deletes and partial unique indexes
- No framework code in domain/application layers (dependency inversion)
- House pattern: `apps/api/src/features/intake/` is the reference feature for backend layering (application ports + thin use cases, Drizzle infrastructure behind them, presentation routes with strict contracts), tests, and shared error handling (specs 0008 and 0009). A new backend feature copies this shape: ports in `application/`, Drizzle in `infrastructure/`, routes in `presentation/`, colocated tests, no logging in the application layer, and shared error classes (`apps/api/src/errors.ts`) rather than inline envelopes. Database integration tests call `applyAllMigrations()` and never name a baseline path.
- Environment variables validated at startup
- Rate limiting per-session/IP on Hono middleware
- Structured logging; no third-party observability (children's data)
- Before writing or modifying Hono routes, middleware, validators, or RPC clients, always use `npx hono routes` or `npx hono snapshot` to verify current behavior. Export app type (`export type AppType = typeof routes`) for proper type inference. For requests, use `app.request()` — no server needed. Cloudflare bindings reach `c.env` automatically via `cf` CLI or generated types. Runtime adapters: `@hono/node-server` for Node, `serve` from `@hono/node-server`. Use `--runtime workerd` for Workerd, `--runtime vite` for Vite projects. Do not write `Bindings` by hand — generate with `cf workers types` or `wrangler types`. Do not add `wrangler.config` or `cloudflare.config` unless targeting Cloudflare Workers explicitly.
- Before writing queries, modifying Drizzle schemas, or generating migrations, use the `neon` MCP server (`get_database_tables`, `describe_table_schema`) to verify the actual database structure rather than assuming local schema files are in sync
- Destructive initial-schema reset: never use `db:push` against an incompatible legacy schema. `pnpm --filter @hamsa/api db:reset-v1:check` only compares the configured URL with operator-verified target hints. `db:reset-v1` is guarded by credential-rotation, backup, target-identity, and exact destructive-confirmation environment flags; inspect/confirm output before executing, and verify schema afterward. The helper is one-time only when no migration journal exists. It records the baseline hash/timestamp in the Drizzle-style journal; confirm compatibility with the installed Drizzle Kit version before generating or applying later migrations.

### Three-layer architecture (04-backend-architecture.md)

Dependencies point down only: Delivery -> Services -> Data.

1. **Delivery** (`src/delivery/<feature>/route.ts`): route handlers only. Parse with Zod, authenticate (Clerk middleware), call a service, map to a response schema. No business rules.
2. **Services** (`src/services/<feature>/service.ts`): domain logic, pure where possible.
3. **Data** (`src/data/<feature>/repository.ts`): Drizzle repositories. Every repository function takes `parentId`; no unscoped query for parent-owned tables (DEC-001). Any child/situation/conversation query is scoped through the parent's id.

## Gotchas

- Secrets live only on API: Clerk secret key, Mux signing keys, DATABASE_URL, gate secret
- App ships public keys only
- No social sign-in in v1 (email-password with verification + optional magic link)
- Token cache in expo-secure-store on mobile
- Expired Clerk token handling on mobile (refresh via Clerk SDK)
- No push server or email provider in v1 (local notifications only)
- Mux free tier has usage limits; monitor as content grows

## Skills and MCP servers

### Agent skills

list here Neon, drizzle, Hono (at api-root dir) and clerk, zod (at repo-root dir)

### Tooling skills

- expo: official skill `npx skills add expo/skills`; community performance skill `npx skills add https://github.com/vercel-labs/agent-skills --skill react-native-skills`; official MCP server (EXPO_UNSTABLE_MCP_SERVER=1), remote `https://expo.dev`, local dev package `pnpm expo install expo-mcp --dev`.
- hono: official skill `npx skills add honojs/skills`; agent CLI integration via `npx @hono/cli agent-init`; Hono CLI for route inspection (`npx hono routes`), snapshots (`npx hono snapshot`), requests (`npx hono request`), batch testing (`npx hono batch`). Not an MCP server.
- drizzle: official skill `pnpm exec drizzle-kit skills`; MCP via `npx --no-install drizzle-kit mcp`
- clerk: official skill `npx skills add clerk/skills`; MCP remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`
- zod: community skill `npx skills add anivar/zod-skill`
- mux: MCP remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`
- stitch: official skill `npx skills add https://github.com/google-labs-code/stitch-skills --skill stitch::react-native`; remote MCP `https://stitch.googleapis.com/mcp` (requires API key)

### MCP servers

- neon (connected)
- expo (connected)
- stitch (recommended)
- Clerk (remote `https://mcp.clerk.com/mcp` or local `npx @clerk/clerk-mcp@latest`)
- Mux (remote `https://mcp.mux.com` or local `npx -y @mux/mcp@latest`)
- drizzle-kit (local `npx --no-install drizzle-kit mcp`)
- Hono CLI (local `npx @hono/cli agent-init`)

## Related specs

- [0001 Stack & Architecture](../docs/specs/0001-stack-architecture.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
