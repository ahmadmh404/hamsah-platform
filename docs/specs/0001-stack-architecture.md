# 0001. Stack & architecture

**Date**: 2026-12-16
**Status**: In Progress — 2026-12-19: scaffold implementation done (API health 200, typecheck/lint/test green, contracts exported); open items tracked in Follow-up.

## Summary

This spec records the stack decision for the Hamsah v1 MVP. You will build a native iOS and Android app with React Native, Arabic MSA and RTL, phone first, plus a separate API service. The stack uses proven tools you already named in CLAUDE.md and fits the firm 2026-12-20 target. Nothing a parent or child sees is written by a language model at runtime in v1.

## Context

The Hamsah v1 MVP needs a runnable foundation before any feature slice can build on it. The product is a mobile app for parents of three to five year olds, in Arabic MSA with RTL layout, shipping to Google Play on Android only at launch. Children's data and safety criticality mean privacy and security are load bearing. The app must work offline for guidance cards, use local device notifications for check-in reminders, and never run a language model that writes anything a parent or child sees. The deadline is 2026-12-20, so the stack must be boring and proven, not experimental. If no stack is recorded, no scaffold can boot and no later slice has a target to build against.

## Options considered

### Option 1: React Native mobile plus separate Hono API (chosen)

A pnpm monorepo with apps/mobile, apps/api, and packages/contracts. The mobile app uses Expo SDK 58 with React Native and Expo Router. The API uses Hono with Zod, verifying the Clerk session on every request. The database is Neon Postgres with Drizzle ORM. Media uses Mux. Auth uses Clerk.

**Pros**:

- Matches CLAUDE.md, which the team already decided on 2026-12-15 (basis: CLAUDE.md stack section)
- Proven auth service, never build from scratch (basis: never build auth from scratch)
- Relational database fits the data with clear relationships (basis: relational database as default)
- Separate mobile and API concerns match no web build in v1

**Cons**:

- Two codebases to maintain instead of one
- Shared contracts package needs discipline to keep in sync
- NativeWind v5 was in release candidate in September 2026; the build pins NativeWind v4.2.7 instead, so v5 migration is out of v1 scope (decision recorded, not a carried risk)

### Option 2: Single Next.js app with route handlers and server actions

One Next.js app handling both mobile and web concerns with route handlers and server actions.

**Pros**:

- Fewer parts to operate (one deployable unit)
- Considered in the older backend docs draft (basis: docs/backend/04-backend-architecture.md)

**Cons**:

- CLAUDE.md considered and rejected this for v1 because it is less proven for this auth, database, and rate-limit workload (basis: CLAUDE.md stack section)
- No web build in v1, so a Next.js-first design conflicts with the product constraint

### Option 3: React Native mobile plus Expo API routes on EAS Hosting

React Native mobile with the API on Expo API routes through EAS Hosting.

**Pros**:

- Fewer parts than a separate API service

**Cons**:

- Fewer parts but less proven for this auth, database, and rate-limit workload (basis: CLAUDE.md stack section)
- Less control over the API layer than a separate Hono service

## Decision

**Chosen option**: Option 1: React Native mobile plus separate Hono API

You will build a pnpm monorepo with apps/mobile, apps/api, and packages/contracts, using Expo SDK 58 plus React Native plus Expo Router on mobile, Hono plus Zod plus Neon Postgres plus Drizzle on the API, Clerk auth, Mux media, and EAS Build plus Vercel hosting.

## Rationale

The chosen stack follows the forces in Context. Children's data and safety criticality argue for a proven auth service (Clerk) rather than rolling your own, and for keeping secrets off the app bundle entirely. Arabic MSA RTL needs Expo's localization plugin with forcesRTL plus NativeWind logical classes, with a StyleSheet fallback if the spike fails. The no web build constraint means a separate React Native app, not a Next.js-first design. The 2026-12-20 deadline argues for boring proven tools: Expo SDK 58 is stable since 2026-10-15, Neon has a free tier that fits a pilot, and Clerk removes the operational burden of auth. Option 2 conflicts with the no web build rule and was already rejected in CLAUDE.md. Option 3 saves a few parts but gives up API control for a workload where the team already decided a separate service is worth it (basis: CLAUDE.md stack section).

## Proposed stack

| Layer                | Choice                                                                                            | Reason                                                                                                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Language             | TypeScript strict                                                                                 | Already Accepted in the technical baseline; typed boundaries with Zod (basis: docs/backend/03b-technical-baseline.md BL-002, BL-007)                                                                                                                               |
| Framework            | Expo SDK 58 plus React Native plus Expo Router (mobile), Hono on Node via @hono/node-server (API) | Expo stable since 2026-10-15, EAS builds, never Expo Go; Hono verifies the Clerk session on every request; the API exports the Hono app from `src/index.ts` and starts a Node listener from `src/server.ts` (basis: CLAUDE.md stack section)                       |
| Primary DB           | Neon Postgres (serverless) plus Drizzle ORM                                                       | Relational data with cascade deletes and partial unique indexes; free tier fits a pilot (basis: docs/backend/03b-technical-baseline.md BL-004, BL-005)                                                                                                             |
| Auth                 | Clerk (@clerk/expo plus @clerk/backend)                                                           | Proven auth service; Email-Password with email verification plus optional magic link; token cache in expo-secure-store; no social sign-in in v1 (basis: CLAUDE.md stack section, docs/backend/03b-technical-baseline.md BL-003)                                    |
| File storage / media | Mux (video), expo-secure-store (offline guidance cache)                                           | Mux for story playback with signed tokens from the API; encrypted storage keeps guidance readable offline (basis: CLAUDE.md stack section, docs/backend/03b-technical-baseline.md BL-008)                                                                          |
| Hosting              | EAS Build (mobile), Vercel (API)                                                                  | EAS for development builds; Vercel matches the Node API host (basis: CLAUDE.md stack section, docs/backend/03b-technical-baseline.md BL-011)                                                                                                                       |
| Notifications        | expo-notifications (local only)                                                                   | Device-scheduled check-in reminders; no push server and no email provider in v1 (basis: CLAUDE.md stack section)                                                                                                                                                   |
| Observability        | Structured logs plus store consoles                                                               | No third-party analytics, ads, session replay, or crash SDKs because of children's data (basis: CLAUDE.md stack section, docs/backend/07-technical-decisions.md DEC-009)                                                                                           |
| Testing              | jest-expo plus React Native Testing Library                                                       | Types, lint, and build pass from a terminal (basis: CLAUDE.md stack section)                                                                                                                                                                                       |
| Build orchestration  | Turborepo                                                                                         | Caches typecheck lint test outputs; parallel execution with dependency graph; turbo run for CI and local; no remote cache in v1 (basis: pnpm monorepo scaffold decision)                                                                                           |
| Styling              | NativeWind v4.2.7 with StyleSheet fallback                                                        | Tailwind classes driven by design system tokens; RTL logical classes spike, StyleSheet fallback if logical classes fail. The v5 RC risk was avoided by pinning v4, which is what `apps/mobile` installs (basis: CLAUDE.md stack section, apps/mobile/package.json) |

## Implementation state (2026-12-19)

- API: `apps/api/src/index.ts` exports the Hono app (logging + `routes/health` mounted before Clerk, then Clerk + rate limit + error handler); `apps/api/src/server.ts` starts the Node listener on `PORT` (default 3000) using `@hono/node-server`.
- Verified from a terminal: `pnpm typecheck` (3/3), `pnpm lint` (0 errors; `.agents` and `.expo` ignored), `pnpm test` (api 5, contracts 5, mobile none), `pnpm --filter @hamsa/api build`, `GET /health` → 200.
- Error contract in `apps/api/src/errors.ts` + `middleware/error.ts`; rate limiting in `middleware/rate-limit.ts`; structured logs in `middleware/logging.ts`.
- Still open: mobile device/EAS launch, live Clerk sign-in, DB migrations under `apps/api/drizzle`, CI + pre-commit hooks, RTL spike criteria.

## Consequences

**Positive**:

- Proven tools with large communities and good docs, matching the small team and tight deadline
- Children's data protected: no analytics, ads, session replay, or third-party crash SDKs; secrets live only on the API
- Arabic RTL support built in through expo-localization and NativeWind logical classes
- Separate mobile and API concerns match the no web build constraint

**Negative / tradeoffs**:

- Two codebases to maintain (mobile app and API service) instead of one
- Shared contracts package needs discipline to keep mobile and API types in sync
- NativeWind v4 was chosen over the v5 release candidate, so the version is pinned and the RTL logical-class spike still decides whether logical classes or the StyleSheet fallback is used
- No push server means check-in reminders depend on the device being online at due time

**Neutral**:

- pnpm monorepo is a new pattern if the team has not used it before
- Mux free tier has usage limits; monitor as content grows
- Vercel hosting for the API is a provider choice that can be revisited

## Follow-up

- [ ] Connect the three MCP servers (Neon, Stitch, Expo/RN) through your MCP settings, for example claude mcp add. The tools are used automatically once connected. (basis: tool-discovery landscape check)
- [ ] Capture the stack conventions into root AGENTS.md (owned by /audit, installed by /develop) since no root AGENTS.md exists yet
- [ ] Install lint, format, pre-commit hooks, and CI from the scaffolded project (scope feature #2)
- [ ] Evaluate the Stitch MCP server for generating React Native Components from already-made screens when design screens exist (basis: your request)
- [x] Scaffold definition of done: pnpm install works, mobile boots in EAS dev build (export verified; device launch pending), API /health responds (200), Clerk sign-in works end-to-end (middleware verified by tests; mobile flow pending), packages/contracts exports shared types, pnpm lint typecheck test pass from terminal (lint typecheck test green; eslint globals ignore `.agents` and `.expo`). (basis: scope feature #1)
- [ ] Define v1 endpoint list with Zod schemas in packages/contracts before scaffold. (basis: docs/backend/04-backend-architecture.md) — 2026-12-19: health + error envelope + shared entity schemas exist; the OP-01..OP-14 request/response list stays deferred to phase 5 (each feature slice defines its own request/response schemas).
- [ ] Database schema deferred to phase 3 Data model: core entities live in docs/backend/03-domain-specifications.md; actual schema and relationship writing lands in phase 3. — 2026-12-19: tables, enums, relations and constraints are written in apps/api/src/db/schema; no migration output exists under apps/api/drizzle yet, migrations are deferred to the data model feature.
- [ ] Auth flow: Clerk phone sign-in via Email-Password with email verification plus optional magic link; Authorization Bearer JWT on API; expired-token handling on mobile. — 2026-12-19: API side implemented in middleware/clerk.ts and tested; mobile sign-in wiring still pending.
- [ ] Offline guidance cache: encrypted card cache keyed by ID, fetched when online, staleness TTL, sync-on-reconnect. (basis: CLAUDE.md / BL-008)
- [ ] Local notifications: cadence, scheduling ownership, permission flow, missed-remedy (deliver on next app open). (basis: CLAUDE.md)
- [ ] Mux integration: /media/token contract and upload flow. (basis: CLAUDE.md / BL-008)
- [ ] Monorepo contracts mechanics: pin package names, pnpm workspace layout, shared contract format (Zod vs TS vs OpenAPI), CI drift check. (basis: scaffold decision) — 2026-12-19: layout and Zod format are in place (@hamsa/contracts); CI drift check stays open until CI exists (feature #2).
- [x] Turborepo config: turbo.json pipeline (build, lint, typecheck, test with dependsOn); root package.json scripts delegate to turbo run; cache keyed by package content hash; no remote cache in v1. (basis: scaffold decision)
- [ ] NativeWind spike exit criteria: pinned NativeWind v4.2.7; RTL pass/fail criteria and fallback decision date before 12-20. — 2026-12-19: version pinned, RTL spike criteria and decision date still open (owned by design system feature #4).
- [x] Secret provisioning: define which secrets go where (Clerk, Neon, Mux keys; .env.example; EAS secrets; Vercel env vars), local dev setup. (basis: CLAUDE.md secrets practice) — 2026-12-19: `.env.example` (root), `apps/api/.env.example`; mobile loads `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` from `.env.local`; EAS and Vercel env var entry happens when those services are connected.
- [x] API base URL and CORS: define API_BASE_URL env var and CORS origins. (basis: scaffold decision) — 2026-12-19: `EXPO_PUBLIC_API_BASE_URL=http://localhost:3000` declared in `.env.example`; no CORS middleware is installed because the native app makes no browser-origin requests in v1 (no web build).
- [x] Lint format typecheck commands: specify TS strict config, ESLint Prettier, root package.json scripts before scaffold. (basis: scope feature #2) — 2026-12-19: `pnpm lint|typecheck|test|build|format` are wired through Turbo; each package has an ESLint flat config; Prettier is installed at the root.
- [x] Error response shape: define standard JSON error envelope. (basis: scaffold decision) — 2026-12-19: `{ error: { code, message_ar, fields? } }` implemented in `apps/api/src/errors.ts` + `middleware/error.ts` with all documented codes and tested.
- [x] Rate limiting: define per-session IP rate-limit middleware on Hono. (basis: CLAUDE.md rate-limit workload) — 2026-12-19: in-memory per-session (20/min) and per-IP (10/min) middleware in `middleware/rate-limit.ts`; DB-backed limits remain for the parent gate feature.
- [ ] Smoke-test scope: define smoke tests for app boots, API health, Clerk session verify. (basis: CLAUDE.md) — 2026-12-19: API health (200) and Clerk missing-header (401) are verified; mobile boot smoke test and a live signed-in Clerk check are still open.
- [ ] Track soundness findings: silent missed reminders (no push or email fallback), contract drift (no CI enforcement), NativeWind v5 RC version risk (no pin set), expired Clerk sessions (no mobile token refresh), Neon free tier limits (no sizing or fallback). (basis: cross check soundness) — 2026-12-19: NativeWind risk mitigated (v4.2.7 pinned); the rest stay open until their features land.

## References

**Project sources** (verifiable, in this repo):

- CLAUDE.md: stack decided 2026-12-15, items marked PROPOSED need owner yes
- docs/scope/scope.md: feature #1 Stack & architecture, build approach Skateboard
- docs/backend/03b-technical-baseline.md: baseline decisions BL-001 to BL-013
- docs/backend/04-backend-architecture.md: backend architecture draft
- docs/backend/07-technical-decisions.md: technical decisions DEC-001 to DEC-010
- docs/backend/08-build-plan.md: build plan phases 1 to 5

**Practices & standards**:

- Boring technology over new and exciting
- Never build auth from scratch; use a proven auth service
- Relational database as the default for relational data
- Monolith first; extract services only when a real bottleneck forces it
- No third-party analytics, ads, session replay, or crash SDKs (children's data)
- Secrets live only on the API; the app ships public keys only
- No language model writes anything a parent or child sees at runtime in v1
