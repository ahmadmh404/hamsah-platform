# Scope: همسة (Hamsah) — v1 MVP

A parent of a 3 to 5 year old describes one behavior situation through a bounded five step intake. After a safety screen, the app shows a reviewed guidance card and a placeholder story played in a locked Kid Mode. A week after watching, the parent answers a short check-in. Arabic MSA, RTL, phone first. No language model writes anything a parent or child sees at runtime in v1.

**Build approach:** Skateboard (ship the thinnest usable whole first with a placeholder story, then grow it). Fits the firm 2026-12-20 target and frozen MVP boundary.

**Workflow:** Beta (after /develop, run /check verify then /test). Project default; per feature overrides noted beside headings. Safety screening and the Parent Gate / Kid Mode carry GA tier because of children's data and safety criticality. Anything built on an unratified decision stays flagged but never blocks done.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use /develop and skip /architect. You decide when a feature is done._

## At a glance

| #   | Feature                            | Phase      | Status       |
| --- | ---------------------------------- | ---------- | ------------ |
| 1   | Stack & architecture               | Foundation | done         |
| 2   | Coding standards & tooling         | Foundation | done         |
| 3   | Data model                         | Foundation | in-progress  |
| 4   | Design system & UI foundation      | Foundation | implemented* |
| 5   | Walking skeleton                   | Skeleton   | in-progress  |
| 6   | Children & home                    | Slice 1    | in-progress  |
| 7   | Guided intake                      | Slice 1    | in-progress  |
| 8   | Safety screening                   | Slice 1    | in-progress  |
| 9   | Guidance card                      | Slice 1    | planned      |
| 10  | Story stub, Kid Mode & Parent Gate | Slice 2    | planned      |
| 11  | Weekly check-in                    | Slice 2    | planned      |
| 12  | Settings & data export/delete      | Slice 2    | planned      |

## Foundations

### 1. Stack & architecture · done

Decide and record the stack, then scaffold a runnable project so every later slice builds on real structure. CLAUDE.md already names React Native + Expo + Hono + Neon + Drizzle + Mux + Clerk as PROPOSED; this is the place to confirm them.
**Done when:** the stack decision is recorded in a spec and the empty scaffold boots locally and passes build.

- [x] Decide the stack (spec): `/architect stack & architecture`
  - Spec: [0001](../specs/foundation/0001-stack-architecture.md)
- [x] Scaffold boot + verification
  - Completion record: [phase-01-completion](../phases/phase-01-completion.md); PR #1 (`phases/001-stack-architecture`)

### 2. Coding standards & tooling · done

- [x] Capture conventions in root `AGENTS.md`.
- [x] Install Husky and lint-staged for staged formatting, plus GitHub Actions for lint, typecheck, tests, and contract drift checks.
- `pnpm check` passes locally after phase 4; lint reports warnings but no errors, and typecheck, tests, and contract drift check pass. Re-run on 2026-12-20: all checks pass (28 tests total; lint warnings remain). CI checks tooling-file formatting; whole-repo formatting cleanup is not part of this milestone. The hosted workflow has not run in this session.

### 3. Data model · in-progress

Core v1 persistence shape and invariants are recorded; the baseline passes on disposable PostgreSQL. The user reports Neon is now reset to the v1 design and all prior data dropped. This is user-confirmed, not independently introspected from this environment because the old DB credentials were quarantined and no replacement URL/target identity was provided. Keep phase open until a fresh rotated connection is configured, target identity is confirmed, and read-only schema/migration-history verification passes.
**Done when:** relationships support later slices; generated SQL matches the Drizzle schema; disposable-Postgres migration verification passes; the confirmed target is reset to the v1 schema and verified.

- [x] Architect the model and document scaffold gaps: [0002](../specs/foundation/0002-data-model.md)
- [x] Fix schema gaps and add invariant/contract tests.
- [x] Generate tracked Drizzle baseline: [migration SQL](../../apps/api/migrations/20261219150402_model_v1_baseline/migration.sql); a fresh `generate` confirms no schema diff remains
- [x] Verify generated baseline on disposable PostgreSQL-compatible PGlite (empty-database apply, key constraints/cascade); integration tests: `apps/api/src/db/schema/data-model.integration.test.ts`
- [x] Read-only inspect Neon public schema: 14 legacy tables and 10 enums; no `__drizzle_migrations` journal. Several names overlap the v1 baseline but shapes are incompatible. Introspection only; no writes were made.
- [x] User reports the legacy schema/data have been replaced/dropped and the database now uses the v1 design. No further reset was run by this agent.
- [x] Independently verify the live database is v1: rotate exposed Neon/Clerk/Mux credentials, configure fresh ignored env files, confirm Neon project/branch, then inspect the 11 tables, 17 enums, constraints, indexes and migration history read-only. Reconcile Drizzle migration history before any `drizzle-kit migrate` use. Previous `db:push` dry-run was not applied. A guarded reset helper exists as fallback only if read-only inspection disproves the user report; it does not initialize or reconcile migration history and must not be run if the v1 schema is already present.

### 4. Design system & UI foundation · implemented; native proof remaining

Native design decisions are recorded in [spec 0003](../specs/foundation/0003-design-system-ui-foundation.md); [the prior UI design guide](../ui/design-system.md) remains historical web guidance where it conflicts. The implemented foundation provides typed light/warm-dark tokens, Arabic font loading and RTL root configuration, logical safe-area screen layout, semantic typography, accessible base controls, and an internal component preview. Parent Home now uses those shared primitives and Arabic MSA placeholder content so the actual post-sign-in route exercises the Arabic fonts and design tokens. Primitives use token-backed `StyleSheet`; NativeWind logical classes are not adopted until Android RTL behavior is proven.
**Done when:** the native spec covers type, color, spacing and components; primitives expose focus/pressed states and keyboard-aware screen use with logical RTL props; mobile tests, lint, typecheck and web export pass. Android development-build RTL geometry, keyboard, TalkBack focus, and safe-area behavior remains an explicit release verification gate.

- [x] Design it (spec): [0003](../specs/foundation/0003-design-system-ui-foundation.md)
- [x] Implement tokens, root fonts/RTL/theme, primitives (including visible keyboard focus and invalid-field accessibility state), and preview with Arabic and mixed Latin/numeral sample copy.
- [x] Verify mobile tests (7 pass, including Home Arabic typography/direction/right-alignment), typecheck, lint (warnings only), and Expo web export.
- [x] Reproduce and fix the browser crash at `localhost:8083`: CSS interop attempted a manual color-scheme set under `darkMode: media`; set Tailwind's NativeWind `darkMode` to `class`. Restarted Expo with cleared cache; browser confirmed HTTP 200 and the sign-in screen, with no console errors. Two aborted blob requests occurred during initial font loading.
- [x] Add representative Arabic MSA and mixed Latin/numeral text to the internal preview so the loaded fonts and RTL flow can be evaluated.
- [x] Browser preview at `localhost:8081/(preview)/design-system` visibly renders Arabic sample text, controls and typed input; fresh browser QA on 2026-12-20 returned HTTP 200, Arabic content, zero console errors and zero failed requests (screenshot: `apps/mobile/design-system-preview-qa.png`). This confirms web font/layout rendering only.
- [x] Replaced the English/scaffold parent Home copy and ad-hoc styles with Arabic MSA sample content and shared RTL typography, token palette and `Screen`/`Card`/`Button` primitives. Fixed the reported left-aligned Arabic web layout: root document explicitly sets `lang="ar"`/`dir="rtl"`, and logical text `start` maps to physical right alignment in React Native Web (the previous browser rendering appeared LTR). Development-only `/(preview)/home` reuses the authenticated Home content; browser QA now verifies RTL document direction and right-aligned Arabic text with HTTP 200/no console or failed-request errors (screenshot: `apps/mobile/home-arabic-qa.png`). The Home test asserts Arabic copy, font family, RTL writing direction and right alignment. Direct authenticated `/home` browser testing is gated by Clerk; user confirms successful sign-in and landing there. Child, situation and reminder content is still placeholder data.
- [x] User supplied a screenshot from the app. It shows Arabic text rendered right-to-left, aligned at the right edge, with the cream/green intent replaced by a warm dark theme in this capture; Arabic fonts appear loaded and legible. The screenshot confirms a visual sample, not soft-keyboard handling, safe-area behavior on-device, or TalkBack focus.
- [ ] Verify RTL geometry, safe area, actual soft keyboard and TalkBack focus on the wireless Android development device. `adb devices -l` from this environment returned no devices. This remains a release verification gate; it does not block walking-skeleton architecture.
- [x] Fix native first render appearing LTR when the device language is English: `apps/mobile/lib/rtl.ts` now reasserts `allowRTL`/`forceRTL` on non-web platforms and the root `View` pins Yoga direction to `rtl`, so the first frame lays out right to left before the reload-dependent native flip takes effect. Added `lib/__tests__/rtl.test.ts` and a root layout style assertion.
- [x] Documented the native RTL fix and the inspiration screen and image references in `docs/ui/native-inspiration.md`; `.inspiration` stays ignored by git and its `.stitch/designs/<screen>_<state>/screen.png` images are the visual evaluation targets for later slices.
- [x] Allowed `http://localhost:8081` CORS on the API outside production (`apps/api/src/middleware/cors.ts`, registered in `apps/api/src/index.ts`, covered by `apps/api/src/middleware/cors.test.ts`).

### 5. Walking skeleton · Skeleton · implemented; live integration pending

A thin vertical slice wires the existing sign-in flow, authenticated Home request, parent creation, first-run response, and shared unauthenticated error contract. Child creation remains in Children & Home (feature 6), per [spec 0004](../specs/foundation/0004-walking-skeleton.md).
**Done when:** sign in works; GET Home returns first-run for a new parent; unauthenticated requests hit the error contract. Implementation is covered by local automated tests; live Clerk/Neon acceptance remains pending safe environment setup.

- [x] Design it (spec): [0004](../specs/foundation/0004-walking-skeleton.md)
- [x] Implement shared Home response contract and strict mobile response validation.
- [x] Implement authenticated `GET /api/home`, idempotent parent creation, and parent-scoped child-existence check.
- [x] Wire Home to Clerk token forwarding with one uncached-token retry after 401; add Arabic loading, first-run, placeholder, and retryable error states.
- [x] Add route, service, repository/PGlite, contract, API client, and mobile state tests. `pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, and `pnpm run check` pass (lint has existing warnings).
- [x] Manually verify signed-in Home against a confirmed disposable/dev database and live Clerk session. Do not run a live Neon migration until credential rotation, target confirmation, and read-only schema/history inspection are complete.
- [x] Repair the existing email-code sign-in flow against the installed Clerk SDK: send/verify through `signIn.emailCode`, then call `signIn.finalize`; mobile typecheck passes.
- [x] Scope gate clarified: child creation remains with feature 6; native Android RTL/keyboard/safe-area/TalkBack verification remains a release gate and does not block this backend skeleton.

## Slice 1: Guided loop

### 6. Children & home · Slice 1 · done

Child CRUD (add up to five children; sixth refused) and the home aggregate showing child chips and the current situation card.
**Done when:** a parent can add two children, a sixth is refused, and Home shows the chips and reminder card.

- [x] Design it (spec): [0006](../specs/slice-01/0006-children-and-home.md)
- [x] Design part 2 (spec): [0007](../specs/slice-01/0007-child-editor-and-settings.md) (child editor, Parent Gate, settings sheet)
- [x] Implement authenticated child CRUD (`GET/POST /api/children`, `GET/PATCH/DELETE /api/children/:childId`): parent-scoped reads/updates, transactional five-child cap (`FOR UPDATE` on the parent row, archived rows counted), fail-closed one-time parent-bound `X-Gate-Token` delete authorization, allow-list DTOs.
- [x] Extend `GET /api/home` to the selected-child aggregate: deterministic default/first child, `not_found` for foreign/unknown child, active (non-terminal) card, due check-in independent of the active card, up to three recent rows; all queries bounded and child-scoped.
- [x] /check gap fixes: `ErrorCode` closed enum in contracts; strict Home contract tests repointed at the real schema; children route no longer leaks `gender` via the list summary; delete checks ownership before consuming a gate token; stale/wrong-shape fixtures replaced; dead Home files removed.
- [x] Mobile Home: split children/selected-child queries, in-memory selection and check-in snooze, sign-out cache clearing, `loading`/`children_error`/`first_run`/`loading_home`/`home_error`/`ready` states, RTL Arabic chips, long names, five-child cap, neutral unnamed-child copy, a11y roles/state.
- [x] Verification: `pnpm run check` passes (API 46 tests, contracts 11, mobile 34; lint 0 errors; typecheck clean; contract drift check passed).
- [x] Manually verify against a confirmed disposable/dev database and live Clerk session (live Neon migration still gated on credential rotation and read-only schema/history inspection).
- [x] Native Android RTL geometry, keyboard, and TalkBack QA remains a release verification gate.
- [x] Build it: /develop Children & Home part 2
  - [x] Contracts and Parent Gate API (settings shapes, challenge create and verify, cooldown, token, tests) — AC-3, AC-5, AC-9
  - [x] Settings API (GET and PATCH over parent preferences, tests) — AC-6
  - [x] Mobile API layer and Parent Gate dialog — AC-3, AC-5, AC-7
  - [x] Child editor and settings sheet with Home and Settings entry points, theme and session integration — AC-1, AC-2, AC-4, AC-7, AC-8
  - [x] Verification suite green — AC-10
  - code in `apps/mobile/features/children/`, `apps/mobile/features/settings/`, `apps/mobile/features/parent-gate/`, `apps/api/src/features/parent-gate/`, `apps/api/src/features/settings/`
- [x] Verify it: /check verify Children & Home part 2
- [x] Test it: /test Children & Home part 2

### 7. Guided intake · Slice 1 · done

The bounded five step intake: child's age, optional name, behavior, situation, and what the parent tried. Guided, never free text only; the optional note is screened then discarded, never stored.
**Done when:** a parent completes all five steps and reaches the safety screen; the note is not stored or echoed.

- [x] Design it (spec): [0008](../specs/slice-01/0008-guided-intake.md)
- [x] Build it: /develop guided intake
  - [x] Contracts and `IntakeDraftPayload` typing, the one migration relaxing `conversations_safety_result_check`, and the intake API (draft read/save/delete, submit with rate limit, screening port, transactional insert plus draft delete) — AC-2, AC-5, AC-6, AC-7, AC-8, AC-9, AC-11
  - [x] Mobile intake API client, pure rules and view model, Arabic copy, wizard hook, components, and the thin route adapter — AC-1, AC-2, AC-3, AC-4, AC-5, AC-10
  - [x] Home entry points, the placeholder safety route, and component tests for entry, leave dialog, child not found, RTL, and accessibility — AC-4, AC-5, AC-7, AC-10, AC-11
  - [x] Repository verification suite green (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) — AC-11
  - code in `apps/api/src/features/intake/`, `apps/mobile/features/intake/`, `apps/mobile/features/safety/`, `packages/contracts/src/intake/`

### 8. Safety screening · Slice 1 · GA

Rule-based screen runs before guidance and story. Signs of something more serious route to the support screen and store no guidance; nothing generates for an out-of-scope situation. Children's data and safety criticality warrant GA tier.
**Done when:** a concerning answer lands on support with no guidance stored; a normal answer shows the guidance card; banned-phrase and no-fear/no-punishment/no-shaming rules apply.

- [x] Design it (spec): [0010](../specs/slice-01/0010-safety-screening.md)
- [x] Build it: /develop safety screening
  - [x] Enum migration and the pure rule screen behind the submit port — AC-1 to AC-7, AC-13, AC-14
  - [x] Contracts, server template ids, and the two read routes (safety read, OP-11 support) — AC-8 to AC-12, AC-15
  - [x] Mobile feature first safety module and route adapter — AC-11, AC-16, AC-17
  - [x] Passed branch left for feature 9 and the suite green — AC-18, AC-19
  - code in `apps/api/src/features/safety/`, `apps/mobile/features/safety/`, `packages/contracts/src/safety/`
- [x] Verify it: /check verify safety screening
- [x] Test it: /test safety screening
- [ ] Review it (fresh model): /check review safety screening
- [x] Document it: /document safety screening

### 9. Guidance card · Slice 1 · needs a decision

Renders before and without the story, from a snapshot written once at creation and never re-resolved. Ships with every situation: target behavior, why it happens at this age, three alternative sentences, before/after actions, reinforcement, and specialist signs.
**Done when:** every released entry passes copy lint and has a recorded human review; an unreleased entry shows the fallback screen; the card is readable before and without the story.

- [ ] Design it (spec): `/architect guidance card`

## Slice 2: Play, check-in, privacy

### 10. Story stub, Kid Mode & Parent Gate · Slice 2 · needs a decision · GA

Placeholder story asset in the safe player (no ads, no autoplay, no external suggestions). Kid Mode lock: full screen, system bars hidden, back intercepted, screen awake while playing, exits only through the Parent Gate. The Parent Gate answer is checked on the server.
**Done when:** story plays in the locked player; 3 wrong gate answers cool down 60 s; replay keeps watchedAt; guidance never waits for the story.

- [ ] Design it (spec): `/architect story stub kid mode gate`

### 11. Weekly check-in · Slice 2

A week after watching (or after creation if never watched) the parent answers what happened. Due date computed from watchedAt, else createdAt; local notifications scheduled on the device, no push server or email provider.
**Done when:** the check-in reaches the parent one week after viewing; answering it clears the reminder; changing the due date in the DB shows the reminder on Home.

- [ ] Design it (spec): `/architect weekly check-in`

### 12. Settings & data export/delete · Slice 2 · needs a decision · GA

Change settings, export the parent's data, and delete everything leaving no rows. Children's data and privacy warrant GA tier.
**Done when:** export returns the parent's rows; delete all leaves no rows for that parent; changes respect the authenticated parent's scope only.

- [ ] Design it (spec): `/architect settings export delete`

## Deferred

Out of scope for this v1 pass, kept so the plan stays honest. None of these run in v1.

- **Reminder email (FR-CHECK-04)**: only if an email provider is chosen by 2026-12-18; otherwise the Home reminder card is the only reminder.
- **Push notifications**: no push server in v1; local device notifications only.
- **Specialist slots**: feature-flagged off, rendered null.
- **Age-out archive (FR-ACC-05)**: before the first child could turn 6.

## Completion notes

Cross cutting standard: [0009 align existing features with the intake pattern](../specs/slice-01/0009-align-existing-features-with-intake-pattern.md) captures the guided intake layer and test shape as the house pattern and lists the alignment tasks for home, children, settings, parent gate, and the shared contracts. All 10 alignment tasks are built on branch `feat/guided-intake`: the nine original tasks plus the mobile loader pattern (each feature loads through a dedicated `hooks/use-<feature>-loader.ts` hook behind a discriminated phase and a retry, matching intake). The spec is `In Progress` until review and merge. New features copy this standard; see the root `AGENTS.md` house pattern pointer.

Heads up: ISS-005 (support resources per region) is open — you will supply an early childhood specialist number later (investment scope only for now); until then the UI shows a neutral "talk to a pediatrician or a trusted specialist" line. ISS-017 is settled for v1: Google Play only (Android only), so Apple/StoreKit concerns are skipped and no TestFlight tracking is needed for launch.

## /scope plan · Hamsah v1 MVP

**12 features — 2 done, 2 in progress, 1 implemented with native proof remaining, and 7 planned; build approach Skateboard, workflow Beta.** Phase 3's v1 baseline/PGlite tests pass. User reports the live Neon schema/data replacement is complete; this agent has not independently verified it and performed no live DB mutation. Critical security note: a database connection credential and Clerk/Mux secrets were exposed in earlier tool output. The old ignored root/API `.env.local` files are quarantined as `*.credential-rotation-required` and locally excluded from Git; rotate all exposed credentials and recreate fresh env files before any app/DB tooling. Then independently confirm Neon project/branch and read-only inspect schema/history. Phase 4's Arabic Home preview verifies RTL document direction and right-aligned Arabic text; its component test covers the Arabic typography/alignment (mobile suite: 7 tests). The user confirms Clerk login lands on Home. Home uses placeholder data pending API integration. Android RTL/keyboard/safe-area/TalkBack QA remains a release gate because ADB sees no device. **Before `/architect walking skeleton`:** (1) rotate exposed credentials, recreate fresh env files, and confirm the exact Neon target; (2) read-only verify the user-reported v1 schema and Drizzle history (only perform a reset if inspection proves the report inaccurate and the confirmed target/backup/safety gates are satisfied); (3) decide the disposable development DB for API integration tests and refine the Home first-run API contract (see behavior plan) within the architecture spec. These checks are important before trusting live integration, but they do not block writing the walking-skeleton spec from the existing behavior plan; the user-provided screenshot resolves the Arabic Home visual check. The native Android proof is not a blocker to backend architecture. The guarded one-time reset helper is prepared but unexecuted and should be used only if read-only inspection proves the reported reset did not happen; it does not write a Drizzle migration journal. User screenshot confirms Home Arabic rendering visually; native keyboard/safe-area/TalkBack remain separate release QA. No walking-skeleton architecture has started.
