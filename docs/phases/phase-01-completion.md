# Phase 01 — Stack & Architecture: completion record

**Branch**: `phases/01-stack-architecture`
**Spec**: [0001-stack-architecture.md](../specs/foundation/0001-stack-architecture.md)
**Date**: 2026-12-19
**Status**: implemented, verified from a terminal; device/EAS and live-Clerk checks still open

## What this phase set out to do

Record the stack decision and scaffold a runnable pnpm monorepo (mobile + API + shared contracts) that boots, passes typecheck/lint/test from a terminal, and enforces the documented error contract and ownership rules from day one.

## What was built

- **Monorepo**: pnpm workspace + Turborepo pipeline (`build`, `lint`, `typecheck`, `test`, `db:*` delegated through `turbo run`).
- **API (`apps/api`)**:
  - Hono app exported from `src/index.ts`; Node listener in `src/server.ts` via `@hono/node-server` (`PORT`, default 3000).
  - `/health` mounted **before** Clerk and rate-limit middleware, so health checks are public; every other route requires a Clerk session.
  - Clerk JWT verification middleware (`middleware/clerk.ts`, `@clerk/backend`), typed `AppError` subclasses with Arabic messages (`src/errors.ts`), unified error envelope `{ error: { code, message_ar, fields? } }` (`middleware/error.ts`).
  - In-memory per-session (20/min) and per-IP (10/min) rate limiting (`middleware/rate-limit.ts`); structured request logs with request id, parent id, operation, status (`middleware/logging.ts`).
  - Three-layer skeleton (delivery / services / data) with placeholder modules; every repository function takes `parentId`.
  - Drizzle schema: parents, children, situations, guidance snapshots, gate (challenges/state/tokens), check-ins, content entries, conversations, story assets, support resources, intake drafts — enums, relations, checks, and partial unique indexes included.
- **Mobile (`apps/mobile`)**: Expo SDK 58 + Expo Router route groups `(auth)`/`(parent)`/`(kid)`, NativeWind v4.2.7, Clerk publishable key via `.env.local`, fonts, RTL (`forcesRTL: true`), placeholder screens.
- **Contracts (`packages/contracts`)**: shared Zod schemas (entities, error envelope, health, pagination) exported as `@hamsa/contracts`.
- **Env**: root and API `.env.example` (Clerk, Neon, Mux, `EXPO_PUBLIC_API_BASE_URL`); mobile loads `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` from `.env.local`.

## Fixes landed this phase

- Schema enums import path (`./enums` → `../enums`) unblocked API typecheck/build.
- `.agents` and `.expo` excluded from mobile ESLint/TS — removed the three lint "errors" that came from skill example files and generated Expo types.
- NativeWind pinned to v4.2.7 (v5 RC risk avoided, decision recorded in spec 0001 and ISS-019 marked mitigated).

## Verification (real runs)

- `pnpm typecheck` — 3/3 packages pass
- `pnpm lint` — 0 errors (api 72 warnings, mobile 10 warnings, all pre-existing/placeholder)
- `pnpm test` — api 5 pass, contracts 5 pass (mobile has no tests yet)
- `pnpm --filter @hamsa/api build` — pass
- `pnpm --filter @hamsa/api dev` + `GET /health` → **200** `{"status":"ok",...}`
- Mobile `expo export` bundle build — pass (device launch not verified)

## Explicitly still open (honest gaps)

- Mobile launch on a real device/EAS dev build; live Clerk sign-in end-to-end.
- Phase-3 data-model baseline is now tracked under `apps/api/migrations`; PostgreSQL integration and live Neon reconciliation remain open (see [ADR 0002](../specs/foundation/0002-data-model.md)).
- CI + pre-commit hooks (scope feature #2); contracts drift check.
- RTL logical-class spike criteria and fallback decision date (feature #4).
- OP-01..OP-14 request/response contract list (phase 5 / per-slice).
