# Handoff: next session, Hamsah backend alignment

Use this note to continue the work in a fresh session. It captures what the previous session verified, changed, and left open. You can skip any step that no longer fits.

## Read first

1. `AGENTS.md` (root) for stack, commands, and layer rules
2. `docs/specs/0001-stack-architecture.md` (the governing spec, Status: Proposed)
3. `docs/scope/scope.md`, feature #1 Stack & architecture (it stays `in-progress`)
4. `docs/backend/03b-technical-baseline.md`, `04-backend-architecture.md`, `05-database-design.md`, `07-technical-decisions.md`, `08-build-plan.md`

## State at handoff (verified by real command runs)

- `pnpm install` works. The git repo has no commits and no remote yet, all files are untracked.
- API package: typecheck, lint, test (2 tests), and build (`tsc`) all pass.
- Contracts package: typecheck and test (5 tests) pass.
- Mobile package: typecheck and lint pass. `expo export` fails with a Babel error: `.plugins is not a valid Plugin property`. The plugins in `apps/mobile/babel.config.js` are `react-native-reanimated/plugin` and `nativewind/babel`. Reanimated is v4.7.1 (its plugin moved to `react-native-worklets/plugin`) and NativeWind is v4.2.7. Debugging this is intentionally last, per the engineer.
- Clerk keys exist now (`.env.local` in `apps/mobile` loads `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`), but no screen wiring has been verified end to end yet.

## What the previous session changed

1. Error contract, per `04-backend-architecture.md`
   - New shape: `{ error: { code, message_ar, fields? } }`
   - New file `apps/api/src/errors.ts`: `AppError` class (uses `ContentfulStatusCode` from `hono/utils/http-status`) plus ready instances `UNAUTHENTICATED`, `VALIDATION`, `NOT_FOUND`, `INTERNAL`
   - `apps/api/src/middleware/clerk.ts` now throws `AppError` with Arabic messages ("مطلوب تسجيل الدخول", "الجلسة غير صالحة أو منتهية")
   - `apps/api/src/middleware/error.ts` maps `AppError`, `HTTPException`, and unknown errors into the contract
   - `apps/api/src/__tests__/clerk.test.ts` updated to the new shape, passes

2. Schema aligned with `05-database-design.md`, in `apps/api/src/db/schema/index.ts`
   - Existing tables updated with the documented columns: parents (theme, reminder settings, quiet hours, `last_export_at`), children (`first_name`, `age_years`, `gender`, `archived`), gate challenges (choices, `expires_at`, `hold_started_at`, consumed), check ins (`how_it_went`, `what_you_used`, `next_step`, `answered_at`, `dismissed_at`), content entries (version, status, behavior, context, body, story script, lint, review and release fields)
   - New tables added: `parent_gate_state`, `parent_gate_tokens`, `conversations`, `story_assets`, `support_resources`, `intake_drafts`
   - Open item: the partial unique index on `behavior` where `status = 'released'`, plus several check constraints from the design doc, are NOT yet expressed in the Drizzle table configs. They need real entries in the third argument of `pgTable`.

3. Relations rewritten in `apps/api/src/db/schema/relations.ts` using the `defineRelations` API from Drizzle v1, covering every table pair that has a real foreign key.

## Remaining tasks, in this order

1. Hosting on Vercel (BL-011): add deployment config for `apps/api` (a `vercel.json` if needed) and confirm the build output works there.
2. Rate limiting (BL-013): add per session and per IP limit middleware on Hono. Stored in DB is the long term answer, in memory is fine for the skeleton.
3. Scaffold the three layer architecture from `04-backend-architecture.md`: Delivery (routes) then Services then Data (repositories) as empty folders with placeholder modules. Every repository function takes `parentId`; no unscoped query for parent owned tables (DEC-001). Then update `apps/api/AGENTS.md` with these conventions.
4. Response allow lists: define strict Zod response schemas (`.strict()`) for existing responses so unknown keys are rejected and no anti field can leak.
5. Structured logs, base version: request id, parent id, operation name, status. Never log names, notes, or guidance text. No third party vendor (DEC-009, DEC-010).
6. Mobile build debug, last: fix `apps/mobile/babel.config.js` (Reanimated v4 moved its plugin to `react-native-worklets/plugin`; verify NativeWind v4 babel entry), then run `pnpm --filter @hamsa/mobile build`. Search online when unsure.

## Explicitly not in this pass

- Do not build any operation from `06-api-data-contracts.md` (OP-01 to OP-14 stay unbuilt).
- Do not mark feature #1 `done` in `docs/scope/scope.md`; it stays `in-progress` until the mobile build passes and the engineer signs off.

## Verification commands

```
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm --filter @hamsa/api build
```
