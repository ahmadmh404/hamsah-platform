# 0009. Align existing features with the intake pattern

**Date**: 2026-12-29
**Status**: In Progress

## Summary

Guided intake (spec 0008) is the newest feature and the most complete example of the project's four layer backend, feature first mobile, strict contracts, and shared database test patterns. The other features were built before it and diverge in a handful of places. This decision defines the intake pattern as the house standard and lists the concrete alignment work, as a task list, on the five existing features: home, children, settings, parent gate, and the shared contracts and database test helpers.

This is a standardizing document. It changes no behavior the parent sees. Every change is a refactor, a test relocation, or a removed log line, with the existing acceptance criteria kept as the safety net.

## Context

The guided intake feature (spec 0008) landed after the previous features and followed the layering and conventions written into `AGENTS.md`: thin use cases, ports defined in the application layer, Drizzle infrastructure behind those ports, strict contracts under `packages/contracts/src/<feature>/`, feature first mobile modules, pure `lib/` derivation, and database tests that apply every tracked migration. While building it, several existing features showed older habits: a log line left in application code, an inline error envelope for rate limits in a route, mobile API clients split between a feature error subclass and a bare shared error, a client whose functions live directly in `api/index.ts`, tests in shared `__tests__/` folders instead of beside the module, and cross-cutting contract schemas still inline in the contracts barrel. The database integration tests were already moved onto the shared full migration helper during the intake work, so that one is a confirmation pass rather than a change.

The scope asks that later features build on real structure. If the intake pattern is the standard, every feature should follow it so a new builder copying a neighbour does not inherit an older shape. Nothing here is a bug today; each item is an inconsistency that grows cost as the codebase grows. The mobile loader pattern is part of this standard: each feature that loads remote data owns a dedicated loader hook with a discriminated phase and a retry, and the existing features' ad hoc loading is aligned to it.

## Requirements

**User stories**:

- As a builder, I want every feature to use the same backend and mobile layering so that a new feature copies one consistent shape.
- As a reviewer, I want database tests to apply the same migration set so that a schema change cannot silently break one feature's tests and pass another's.
- As a maintainer, I want no request bodies or personal data in logs so that children's data stays protected.

**Acceptance criteria** (each is IDed and independently checkable):

- **AC-1**: No application layer logs request data. The `console.log` in `apps/api/src/features/children/application/children.ts` (the delete authorization line) is removed, and no other application file logs; no log line prints a request body, a child name, a Clerk id, or a gate token.
- **AC-2**: One error envelope for rate limits. The parent gate route's inline `cooldownResponse` (which builds an `ErrorResponseSchema` by hand) is replaced by throwing the shared `GateCooldownError` error class (in `apps/api/src/errors.ts`), matching how intake maps `RateLimitedError`, keeping the `429 gate_cooldown` code, the `cooldownSecondsRemaining` field, and the `X-Gate-Cooldown-Seconds` header; the route test is updated.
- **AC-3**: Mobile API clients share one error shape. Today `home` and `intake` rethrow through a feature error subclass (`HomeApiError`, `IntakeApiError`) while `children`, `settings`, and `parent-gate` let `apiRequest` throw `ApiError` directly. Pick one shape and apply it to all five clients so a caller catches the same type everywhere.
- **AC-4**: Mobile API clients live in `api/client.ts` behind `api/index.ts` for every feature, matching intake. The children client moves its functions from `api/index.ts` into `api/client.ts`, and every feature exports its `api/` barrel the same way.
- **AC-5**: Mobile tests live beside the module they cover. Intake colocated its tests next to the code (`api/client.test.ts`, `lib/intake-rules.test.ts`, `lib/view-model.test.ts`, `screens/IntakeScreen.test.tsx`); the other features move their client, form, view model, and screen tests out of shared `__tests__/` folders to sit beside the module. The `jest.config.js` `testMatch` already covers both shapes.
- **AC-6**: Database integration tests apply the same migration set. `home`, `children`, `parent-gate`, and `settings` integration tests already call `applyAllMigrations`; this task confirms every database test in `apps/api/src` uses it and no test reads a baseline file path by hand.
- **AC-7**: Contracts follow the capability-first module shape. Every shared schema lives under `packages/contracts/src/<feature>/schemas.ts` with inferred DTO types beside it; the cross-cutting schemas currently defined inline in `packages/contracts/src/index.ts` (`ErrorResponseSchema`, `HealthResponseSchema`, `SignInRequestSchema`, `VerifyCodeRequestSchema`, `PaginationParamsSchema`, `PaginatedResponseSchema`, and the legacy domain schemas `ParentSchema`, `ChildSchema`, `SituationSchema`, `GuidanceSnapshotSchema`, `GateChallengeSchema`, `CheckInSchema`, `ContentEntrySchema`) move into focused modules (`errors/`, `health/`, `pagination/`, and a legacy or domain module), leaving the barrel re-export only.
- **AC-8**: Schemas have colocated boundary tests. Each contract module has a `*.test.ts` beside it, covering valid, invalid, unknown key, and identifier constraints, like intake's `intake/schemas.test.ts`. `children`, `settings`, `parent-gate`, and `intake` already have one; `home` and the moved cross-cutting modules do not and get one (the shared `__tests__/schemas.test.ts` becomes the source for those).
- **AC-9**: Mobile features load through a dedicated loader hook. Each feature that loads remote data owns a `hooks/use-<feature>-loader.ts` hook that exposes a discriminated `phase` (`loading` | `load_error` | `ready`, with the loaded data on `ready`) and a `retry`, guards stale responses with a token ref, and cleans up on unmount, like `intake/hooks/use-intake-loader.ts`. The screen renders the calm loading, the calm retryable error, then the content. The loader lives beside the feature's other hooks, has a colocated `*.test.ts`, and a feature may keep a richer phase only when its UI needs distinct states (home's `HomeLoadState` keeps `first_run` and the two error kinds).
- **AC-10**: Verification. The repository suite (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) passes after the alignment, with no behavior change in the existing feature tests.

## Options considered

### Option 1: Adopt the intake pattern as the house standard, align the existing features in one migration

Treat specs 0004 to 0008 as the target shape, fix every divergence in one coordinated pass with the existing tests as the safety net, and write the standard into `AGENTS.md` so new features copy it.

**Pros**: One consistent shape across the repo; no half migrated feature; the existing suite proves no behavior changed.

**Cons**: One larger change touching all features; conflicts with any in flight work.

### Option 2: Standard for new code only, track existing divergence as debt

Write the standard and require it for new features, leaving the existing ones as they are with a debt list.

**Pros**: Smallest immediate change; no risk to working features.

**Cons**: The codebase keeps two shapes, and the next builder copies whichever neighbour they open; the debt list ages without an owner.

### Option 3: Align one feature at a time in separate passes

Fix one feature per change (home, then children, then settings, then parent gate), each verified on its own.

**Pros**: Small blast radius per change; easy to review and revert.

**Cons**: Slower to reach consistency; the standard is only implied until the last pass lands.

## Decision

**Chosen option**: Option 1: Adopt the intake pattern as the house standard, align the existing features in one migration

Follow the intake feature as the reference for backend layering, mobile module layout, contract modules, and database tests. Align the existing features in one task list, then record the standard as a short pointer in the root `AGENTS.md` (owned by `/sync`, not this spec).

**Implementation skills**: `hono` (`honojs/skills`, `.agents/skills/hono/`) · `drizzle` (`drizzle-team/skills`, `.agents/skills/drizzle/`) · `zod` (`anivar/zod-skill`, `.agents/skills/zod/`)

## Rationale

The repo is a small v1 with a frozen scope and one worked example of the full stack (intake). Two shapes in one small repo is the worst outcome: a builder copying home will get a different structure from a builder copying intake. A single pass is feasible because the changes are mechanical and the existing acceptance tests already pin the behavior. Option 3 is the fallback if review prefers small diffs; the task list is the same either way.

## Feature design

**Standard definition**

**Canonical pattern** (backend use case + port + infrastructure, as in `apps/api/src/features/intake/`):

```ts
// application/intake.ts: ports and thin use case, no framework or ORM imports
export interface IntakeRepository {
  ensureParent(clerkUserId: ClerkUserId): Promise<ParentId>; /* ... */
}
export function createIntakeService(
  deps: IntakeServiceDependencies,
): IntakeService {
  /* calls port */
}

// infrastructure/repository.ts: Drizzle implements the port
export function createIntakeRepository(
  database: IntakeDatabase,
): IntakeRepository {
  /* ... */
}

// presentation/route.ts: parse, call use case, map to response schema
export function createIntakeRoutes(service: IntakeService) {
  return new Hono().get("/:childId/intake-draft", async (c) => {
    /* ... */
  });
}
```

**Canonical pattern** (mobile feature):

```ts
// features/<feature>/api/client.ts, re-exported by api/index.ts
export function fetchX(
  getToken: ClerkTokenGetter,
  id: string,
): Promise<XResponse> {
  return apiRequest(getToken, `/api/x/${id}`, XResponseSchema, {
    fallback: "...",
  });
}
// features/<feature>/hooks/use-<feature>-loader.ts owns the load behind one phase
// features/<feature>/lib/*.ts pure derivation; hooks/ orchestration; components/{atoms,molecules,organisms}; screens/
```

**Canonical pattern** (mobile loader hook):

```ts
export type XLoadPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | { readonly kind: "ready"; readonly data: XData };

export function useXLoader(input: XLoaderInput): {
  readonly phase: XLoadPhase;
  readonly retry: () => void;
} {
  // loads through the feature api client, guards stale responses with a token,
  // cleans up on unmount, and exposes retry
}
```

**Canonical pattern** (database integration test):

```ts
// applies every tracked migration in journal order, never a baseline path by hand
const pg = await applyAllMigrations();
```

**Replaces**:

- `console.log` left inside application use cases (e.g. `children/application/children.ts`).
- An inline error envelope for a rate limit response in a route, instead of the shared error class.
- Mobile clients that throw a bare `apiRequest` error one way and a per feature subclass another way.
- Mobile API functions placed directly in `api/index.ts`.
- Shared `__tests__/` folders next to the code they cover.
- Cross-cutting schemas defined inline in `packages/contracts/src/index.ts`.
- Contract modules without colocated boundary tests.
- Loading state derived ad hoc inside a screen or a larger hook instead of a dedicated loader hook.

**Enforcement**:

The repository verification suite (`pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) plus a short pointer in `AGENTS.md`; no custom lint rule is added in this pass.

**Rollout**:

Single alignment pass, task list below; new code follows the standard immediately.

**Exceptions**:

None. The preview routes under `app/(preview)/` are development only and are not bound by the production layering rules.

**Alignments (task list)**

- [x] 1. Remove the application layer `console.log` in `apps/api/src/features/children/application/children.ts` and any other application file that logs request data. Satisfies **AC-1**.
- [x] 2. Replace the parent gate route's inline `cooldownResponse` with the shared `GateCooldownError`, keeping the `429 gate_cooldown` envelope, `cooldownSecondsRemaining` field, and `X-Gate-Cooldown-Seconds` header; update its route test. Satisfies **AC-2**.
- [x] 3. Unify the mobile API client error shape across `children`, `settings`, and `parent-gate` with `home` and `intake`: pick `ApiError` direct or a per feature subclass, and apply the same shape to all five clients. Satisfies **AC-3**.
- [x] 4. Move the children client functions from `apps/mobile/features/children/api/index.ts` into `apps/mobile/features/children/api/client.ts`, re-exporting through `api/index.ts` like intake. Satisfies **AC-4**.
- [x] 5. Move the colocated unit tests beside the modules they cover (`children`, `parent-gate`, `settings`, and `home` screen `__tests__/` tests) to the intake shape; keep `jest.config.js` `testMatch` unchanged. Satisfies **AC-5**.
- [x] 6. Confirm every database integration test in `apps/api/src` uses `applyAllMigrations` and no test names a baseline path directly. Satisfies **AC-6**.
- [x] 7. Split the cross-cutting and legacy contracts out of `packages/contracts/src/index.ts` into focused modules (`errors/`, `health/`, `pagination/`, and a legacy or domain module) and keep the barrel re-export only. Satisfies **AC-7**.
- [x] 8. Add colocated boundary tests for every contract module that lacks one (`home`, and the moved cross-cutting modules), covering valid, invalid, unknown key, and id cases. Satisfies **AC-8**.
- [x] 9. Run the repository verification suite and fix failures. Satisfies **AC-10**.
- [x] 10. Add a dedicated loader hook per feature (`children` editor, `settings`, `home`, `parent-gate`) behind a discriminated phase and a retry, matching `intake/hooks/use-intake-loader.ts`; wire each feature's screen hook to it and add a colocated `*.test.ts` per loader. Satisfies **AC-9**.

## Consequences

**Positive**:

- Every feature follows one layering and test shape, so new features copy a consistent pattern.
- Every feature that loads remote data does so through a dedicated loader hook with a phase and a retry, so loading and error handling are consistent and testable.
- No application logs contain request data.
- Database integration tests all run the full migration set.

**Negative / tradeoffs**:

- One larger refactor across all features; existing tests are the safety net, so any gap in them is a risk.
- Moving contracts and tests touches many imports; the typecheck is the guard.

**Neutral**:

- No schema migration; no behavior changes the parent can see.
- The standard pointer in `AGENTS.md` is added by `/sync`, not this spec.

## Follow-up

- [x] `/sync` adds a short "house pattern: see spec 0008 and 0009" pointer to root `AGENTS.md` after the alignment lands.
- [ ] Confirm whether `children/application/children.ts` and any other application file still log after task 1.
- [ ] Native Android QA remains the release gate for the mobile refactors; no new native surface is introduced here.
