# 0007. Child editor, Parent Gate, and settings sheet (Children & Home, part 2)

**Date**: 2026-12-25
**Status**: In Progress

## Summary

This adds the seco
nd half of the Children and Home feature: the parent can now add, edit, and delete children from the app, open a settings sheet that saves real preferences, and pass a Parent Gate before a child is deleted. The API gains the Parent Gate challenge and token flow plus a settings read and update endpoint, and mobile gains the child editor sheet, the settings sheet, and the gate dialog. Export and delete all data are deferred to spec 12, so the settings sheet ships without those controls. The existing database schema already supports everything, so no migration is needed.

## Context

Spec 0006 delivered child create, read, update, and delete on the API and the read side of Home on mobile. Its mobile scope deliberately excluded any child management form or mutation, and child deletion on the API already fails closed until a valid Parent Gate token is supplied, but no endpoint issues that token yet. That leaves the parent unable to add a child from the app, unable to edit or remove one, and unable to change any preference.

The inspiration package already designs the missing surfaces: a child editor overlay (add and edit, delete behind confirm and Parent Gate), a settings and privacy overlay (account, reminders, children, and data sections), and a Parent Gate dialog (pick the spoken Arabic number word, three wrong answers start a 60 second cooldown). The database baseline already contains `parents` preference columns, `gate_challenges`, `parent_gate_state`, and `parent_gate_tokens`, and the existing delete authorization consumes the exact token format the gate must issue. The scope row for feature 6 still lists child CRUD as done at the API level only, so the feature needs this second spec to close the mobile loop.

The constraints are the usual ones for this product: Arabic MSA and RTL first, no analytics or child data telemetry, secrets only on the API, strict allow list contracts, parent scoping on every query, and the Parent Gate checked on the server with cooldown state in the database so a restart cannot reset it. The scope defers any email provider and push server, and v1 reminders are device local notifications, so the reminder channel values on the wire are `local` and `none` even though the inspiration mock shows `push` and `email`.

## Requirements

**User stories**:

- As a parent, I want to add my child from Home or Settings so that Home can show their situations.
- As a parent, I want to edit a child's name, age, or gender so that the guidance uses correct details.
- As a parent, I want to delete a child only after passing the Parent Gate so that a child cannot remove data by accident.
- As a parent, I want to change theme and reminder preferences and have them saved so that the app behaves the way I set it.
- As a parent, I want a clear cooldown message after wrong gate answers so that I know when to try again.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: Add child. Home shows an add child entry when fewer than five children exist (a trailing chip in the child switcher, and a working add button on the first run card), and Settings shows an add child row when fewer than five children exist. Both open the child editor in add mode. The form requires a first name (trimmed, whitespace collapsed, 1 to 20 characters), an age of 3, 4, or 5, and a gender of `boy` or `girl`. Saving sends `POST /api/children`, closes the editor, and the new child appears in Home and Settings and can be selected. Closing with unsaved changes asks to discard first; saving an unchanged edit closes without a request.
- **AC-2**: Edit child. Selecting a child's edit action in Settings opens the editor in edit mode, loads the child with `GET /api/children/:childId`, and prefills the form. Loading shows a skeleton, a load failure shows a retry, and a missing child shows a not found message with a close action. Saving sends a `PATCH` with only the changed fields and the editor closes. Home and Settings show the updated values.
- **AC-3**: Delete child. In edit mode the editor offers delete. Tapping it opens a confirmation dialog; confirming opens the Parent Gate; only a passed gate sends `DELETE /api/children/:childId` with the issued token in `X-Gate-Token`. Success closes the editor and removes the child from Home and Settings, and deleting the last child returns Home to the first run state. A failed delete keeps the editor open and shows a delete error. A missing, invalid, expired, reused, or wrong parent token returns `403 gate_required` and deletes nothing.
- **AC-4**: Five child limit. Add entry points are hidden at five children. A create at the cap returns `409 conflict` and the editor shows the limit message without a partial insert. Concurrent creates never exceed five children (existing transactional behavior retained).
- **AC-5**: Parent Gate API. `POST /api/gate/challenges` issues one active number word challenge for the authenticated parent: a prompt, six Arabic number word choices, attempts remaining, and cooldown seconds remaining. The answer and its hash are never returned. `POST /api/gate/challenges/:challengeId/verify` with `{ choiceIndex }` returns `passed` with a gate token and expiry, or `wrong` with a fresh challenge and one fewer attempt, or `locked` with a fresh challenge after three consecutive wrong answers. Locking stores a 60 second cooldown in `parent_gate_state` that survives a restart, and requests during cooldown return `429 gate_cooldown` with the remaining seconds. A correct answer resets the failure count. The issued token is bound to the parent, single use, valid for 5 minutes, stored by `jti` in `parent_gate_tokens`, and is accepted by child delete. A foreign or unknown challenge id returns `404 not_found`.
- **AC-6**: Settings API. `GET /api/settings` returns the authenticated parent's email (nullable), theme (`light`, `dark`, or `system`), reminder enabled flag, reminder channel (`local` or `none`), and quiet hours start and end. `PATCH /api/settings` accepts a strict partial of theme and reminders (at least one field, nested reminders non empty), updates only the caller's parent row, and returns the same shape. Unauthenticated requests return `401 unauthenticated`; invalid values or unknown keys return `400 validation`. A parent can never read or write another parent's settings.
- **AC-7**: Mobile settings sheet. Opening Settings shows a loading skeleton, a retryable load error on failure, and when ready: the account email when present, a theme control with light, dark, and system options, a weekly reminder switch, a reminder channel control (`local`, `none`) disabled while reminders are off, and three quiet hours presets disabled while reminders are off. Each change shows immediately, saves at once with `PATCH /api/settings`, and on failure rolls back only that field and shows a save error. The sheet has no export or delete all controls in this pass.
- **AC-8**: Integration and session. Child create, update, and delete refresh the children, home, and settings queries. When the selected child is removed, Home falls back to the first child or to first run. Signing out or changing account clears cached children, home, settings, and gate state. The theme preference applies app wide as soon as settings load (system follows the device scheme) and falls back to the device scheme when signed out.
- **AC-9**: Contracts and privacy. Shared strict Zod schemas for settings and the Parent Gate live in feature modules with boundary tests for valid payloads, invalid payloads, unknown keys, and identifier constraints. Responses are allow lists only. No parent id, Clerk id, answer hash, gate token, or child data appears in logs or unrelated responses. Existing children and home contracts stay unchanged.
- **AC-10**: Verification. Unit, route, and disposable PostgreSQL (PGlite) integration tests cover gate cooldown persistence, single use and expiry of the token, parent scoping of settings and gate, and the delete flow. Mobile tests cover the editor, gate dialog, and settings states, RTL and accessibility roles. The repository verification suite (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) passes.

## Options considered

### Option 1: Settings API with real preferences, export and delete all deferred

Build `GET` and `PATCH /api/settings` over the existing `parents` columns, wire the settings sheet for account, theme, and reminders, and leave the data section for spec 12. The Parent Gate ships the number word challenge only, using the existing gate tables and the existing delete token consumer.

**Pros**:

- The parent gets a working editor and settings sheet in one pass.
- Export and mass delete stay with spec 12, where they receive the GA treatment the scope asks for.
- The settings response shape does not change when spec 12 adds data controls.

**Cons**:

- The settings sheet differs from the inspiration by missing the data section until spec 12.
- The theme control is cosmetic until dark mode receives native QA.

### Option 2: Full inspiration settings sheet including export and delete all

Also build `POST /api/data/export` and `DELETE /api/data`, gated, in this pass.

**Pros**:

- Matches the inspiration overlay completely.

**Cons**:

- Pulls the highest risk privacy operations into a feature that is not tiered or scoped for them.
- Export delivery on mobile has no chosen channel (the inspiration assumes email, which is deferred), so it would need another decision now.

### Option 3: Parent Gate with both number word and press and hold

Add the 3 second press and hold alternative (`hold/start` and `hold/complete`) in this pass.

**Pros**:

- Matches the inspiration dialog fully.

**Cons**:

- Adds time window state and its own abuse surface for an accessibility alternative that is not required by any acceptance criterion.
- The existing `hold_started_at` column already leaves room to add it later without a migration.

## Decision

**Chosen option**: Option 1: Settings API with real preferences, export and delete all deferred

Implement the child editor, the settings sheet backed by a real settings endpoint, and a number word Parent Gate that issues the one time token the existing child delete already requires. Export and delete all data remain out of this pass and are delivered by spec 12. The press and hold gate alternative is deferred.

**Implementation skills**: `expo-router` (`expo/skills`, `.agents/skills/expo-router/`) · `expo-native-ui` (`expo/skills`, `.agents/skills/expo-native-ui/`) · `hono` (`honojs/skills`, `.agents/skills/hono/`) · `clerk-expo` (`clerk/skills`, `.agents/skills/clerk-expo/`) · `drizzle` (`drizzle-team/skills`, `.agents/skills/drizzle/`) · `zod` (`anivar/zod-skill`, `.agents/skills/zod/`)

## Rationale

Spec 0006 already left a failing closed delete on the API and the database baseline already contains the gate tables and the parent preference columns, so the shortest honest path is to complete the loop those pieces were built for. Adding real settings costs one endpoint pair and one sheet; adding export and delete all would force a delivery channel decision (the deferred email provider) and would put the most destructive operations into a spec that is not tiered for them. The number word gate satisfies every acceptance criterion of the Parent Gate contract and reuses the existing token consumer, while the press and hold method can be added later without a migration because the column already exists.

The channel enum on the wire is `local` and `none`, not the inspiration's `push` and `email`, because the database enum and the v1 decision (local device notifications only, no push server, no email provider) already settle it. The settings response omits the children list that OP-12a sketches, because mobile already loads children from `GET /api/children` and shares that cache with Home.

## Feature design

**Data model sketch**: no schema change and no migration. The feature uses existing tables.

| Entity               | Fields used                                                                                                                                                                                                                                                              | Notes                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `parents`            | `id` PK, `clerk_user_id` unique, `email` nullable, `theme` enum light/dark/system default system, `reminder_enabled` bool default true, `reminder_channel` enum local/none default local, `quiet_start` time default 21:00, `quiet_end` time default 08:00, `updated_at` | Settings live here. One row per Clerk user via the existing parent resolution.           |
| `gate_challenges`    | `id` PK uuid, `parent_id` FK cascade, `question` text, `answer_hash` text, `choices` text[], `is_active` bool, `expires_at`, `consumed` bool, timestamps                                                                                                                 | One active challenge per parent. Issuing a new challenge deactivates the previous one.   |
| `parent_gate_state`  | `parent_id` PK FK, `failed_attempts` int, `cooldown_until` nullable                                                                                                                                                                                                      | Three consecutive wrong answers set `cooldown_until = now + 60 s` and reset the counter. |
| `parent_gate_tokens` | `jti` PK uuid, `parent_id` FK, `expires_at`, `used_at`, timestamps                                                                                                                                                                                                       | Written by the gate issuer, consumed by the existing delete authorization.               |
| `children`           | unchanged                                                                                                                                                                                                                                                                | Existing CRUD reused.                                                                    |

Relationships: `parents` 1:N `children`, 1:N `gate_challenges`, 1:1 `parent_gate_state`, 1:N `parent_gate_tokens`. No new constraints, indexes, or migration.

**State transitions**:

- Gate challenge: `active` to `consumed` on a correct answer, to `inactive` when a newer challenge is issued, and to `expired` by `expires_at` (10 minutes after issue).
- Gate cooldown: `open` to `cooling` when three consecutive wrong answers land, to `open` when `cooldown_until` passes. Stored in `parent_gate_state`, checked against the injected clock.
- Gate token: `issued` to `used` on first successful delete, or expired after 5 minutes.

**API surface**:

| Endpoint                                   | Method | Key inputs                                                                                                         | Key outputs                                                                                                                                                        | Auth   | Key errors                                                                    |
| ------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------- |
| `/api/gate/challenges`                     | POST   | none                                                                                                               | `{ challengeId, prompt, choices (6 strings), attemptsRemaining, cooldownSecondsRemaining }`                                                                        | bearer | `429 gate_cooldown` with `fields.cooldownSecondsRemaining`                    |
| `/api/gate/challenges/:challengeId/verify` | POST   | `choiceIndex` int 0 to 5 (required)                                                                                | `{ status: 'passed', gateToken, expiresAt }` or `{ status: 'wrong', challenge, attemptsRemaining }` or `{ status: 'locked', challenge, cooldownSecondsRemaining }` | bearer | `400 validation`, `404 not_found`, `429 gate_cooldown` with remaining seconds |
| `/api/settings`                            | GET    | none (reject query keys)                                                                                           | `{ account: { email }, theme, reminders: { checkInReminderEnabled, channel, quietHours: { start, end } } }`                                                        | bearer | `401`, `500`                                                                  |
| `/api/settings`                            | PATCH  | strict partial: `theme`, `reminders.{checkInReminderEnabled, channel, quietHours.{start,end}}`, at least one field | same as GET                                                                                                                                                        | bearer | `400 validation`, `401`, `500`                                                |

Existing endpoints reused unchanged: `GET/POST /api/children`, `GET/PATCH/DELETE /api/children/:childId`. The verify response challenge object has the same shape as the create response challenge.

**Value sourcing** (every value each action produces, computes, or displays names where it comes from):

| Action                | Value produced / displayed            | Source                                                                                                                                                 |
| --------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gate challenge create | `prompt`                              | derived from the chosen target number, formatted with the Arabic number word (`اضغط على الرقم <word>`)                                                 |
| Gate challenge create | target number and six choices         | generated server side from the injected random source, range 4 to 60, six distinct values including the target                                         |
| Gate challenge create | `answer_hash`                         | HMAC SHA256 of the answer word with `GATE_TOKEN_SECRET`, stored only                                                                                   |
| Gate challenge create | `attemptsRemaining`                   | derived from `parent_gate_state.failed_attempts` (3 minus failures)                                                                                    |
| Gate challenge create | `cooldownSecondsRemaining`            | derived from `parent_gate_state.cooldown_until` minus current clock                                                                                    |
| Gate verify           | `passed` token                        | signed payload `{ jti, parentId, exp }` with `GATE_TOKEN_SECRET`, row inserted in `parent_gate_tokens` with the same `jti`, `expires_at = now + 5 min` |
| Gate verify           | `wrong` / `locked`                    | derived from comparing the hashed selected choice with `answer_hash`, then incrementing `failed_attempts`; locked sets `cooldown_until = now + 60 s`   |
| Gate verify           | fresh challenge after wrong or locked | same generator as create, previous challenge deactivated                                                                                               |
| Settings read         | `account.email`                       | `parents.email`                                                                                                                                        |
| Settings read         | `theme`                               | `parents.theme`                                                                                                                                        |
| Settings read         | `reminders.checkInReminderEnabled`    | `parents.reminder_enabled`                                                                                                                             |
| Settings read         | `reminders.channel`                   | `parents.reminder_channel`                                                                                                                             |
| Settings read         | `quietHours.start`, `quietHours.end`  | `parents.quiet_start`, `parents.quiet_end` formatted `HH:mm`                                                                                           |
| Settings update       | updated values                        | merged into the caller's `parents` row, `updated_at` set to current time, full row re-read and returned                                                |
| Child editor          | prefilled values                      | `GET /api/children/:childId` (`firstName`, `ageYears`, `gender`)                                                                                       |
| Child editor          | delete authorization                  | `gateToken` from the gate verify response, sent as `X-Gate-Token`                                                                                      |
| Child editor          | limit message                         | `409 conflict` response from `POST /api/children`                                                                                                      |
| Mobile gate dialog    | cooldown countdown                    | `cooldownSecondsRemaining` from the response or `429` error fields, ticked locally once per second                                                     |
| Mobile settings sheet | displayed email                       | `GET /api/settings` `account.email`, omitted when null                                                                                                 |
| Mobile settings sheet | quiet hours labels                    | `quietHours.start` and `quietHours.end` formatted from the response                                                                                    |
| Mobile app theme      | resolved scheme                       | `theme` preference: `light` or `dark` directly, `system` resolved from `useColorScheme()`                                                              |
| Mobile editor         | child name in delete confirmation     | current form first name, falling back to neutral child copy when empty                                                                                 |

**Key invariants**:

- At most one active, unexpired, unconsumed gate challenge per parent. Issuing a new one deactivates older ones for that parent.
- The answer word and its hash never leave the server. Only choices, prompt, and counts are returned.
- Cooldown is enforced from the database row on every challenge create and verify, using the injected clock, so a restart or reload cannot reset it.
- Three consecutive wrong answers lock for 60 seconds and reset the failure counter. A correct answer resets the failure counter.
- A gate token is bound to the parent, single use, and expires after 5 minutes. Consumption is atomic (existing conditional update on `used_at IS NULL`).
- Child delete checks ownership before consuming the token (existing behavior retained).
- Settings updates are parent scoped: every read and write filters by the resolved parent id. `PATCH` never accepts a parent id or child data.
- `PATCH /api/settings` with an empty object, unknown keys, an invalid theme, an invalid channel, a malformed time, or an empty `reminders` object is rejected with `400 validation`.
- Quiet hours times must match `HH:mm` in 00:00 to 23:59, and `start` must differ from `end` (a zero length quiet window is rejected as invalid).
- Child editor form rules on mobile: first name trimmed and whitespace collapsed to 1 to 20 characters, age 3, 4, or 5, gender `boy` or `girl`. The API keeps its existing nullable first name and gender rules.
- Settings changes on mobile are optimistic with per field sequencing; a failed save rolls back only that field if no newer change to the same field exists.

**Security model**:

- Every new route sits behind the existing Clerk middleware and rate limit middleware. The parent is resolved from the verified Clerk user id only; no route accepts a parent id.
- Gate challenge ownership: a challenge id belonging to another parent or not existing returns `404 not_found`. Token verification binds `parentId` to the caller's resolved parent.
- Gate token signing uses the existing `GATE_TOKEN_SECRET`. No secret reaches the mobile bundle. The token lives only in memory on the device and is sent once in `X-Gate-Token`.
- Logs never include request bodies, names, child data, tokens, answer hashes, or Clerk ids; existing logging middleware rules apply.
- No analytics, ads, session replay, or third party crash SDKs. No local persistence of child, home, settings, or gate data beyond the in memory query cache, which is cleared on sign out or account change.
- Children's data and safety criticality apply. The gate is verified on the server, never trusted from a client flag.

**Configuration required**:

- No new environment variables. The feature reuses `GATE_TOKEN_SECRET` (already required by child delete authorization).

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):

- Happy path: add a child from Home, edit it from Settings, delete it after passing the gate; Home and Settings reflect each step and the last delete returns Home to first run, verifies **AC-1**, **AC-2**, **AC-3**.
- Limit case: creating a sixth child returns `409 conflict`, the editor shows the limit message, add entry points are hidden at five, and parallel creates never exceed five, verifies **AC-4**.
- Gate failure case: three wrong answers set a 60 second cooldown that persists in `parent_gate_state` and blocks create and verify with `429 gate_cooldown` until it passes, verifies **AC-5**.
- Gate token case: an expired, reused, wrong parent, or missing token returns `403 gate_required` and leaves the child in place; a valid token deletes once, verifies **AC-3**, **AC-5**.
- Gate ownership case: verifying another parent's challenge returns `404 not_found`, verifies **AC-5**.
- Settings happy path: read defaults, patch theme and reminders one at a time, see persisted values on re-read, verifies **AC-6**.
- Settings validation case: unknown key, empty patch, bad theme, bad channel, bad time all return `400 validation` and change nothing, verifies **AC-6**.
- Settings scoping case: a parent's `PATCH` never changes another parent's row, verifies **AC-6**, **AC-9**.
- Mobile settings failure case: a failed save rolls back only the changed field and shows the save error; load failure shows retry, verifies **AC-7**.
- Mobile integration case: removing the selected child falls back to the first child, sign out clears caches, theme applies app wide and falls back to device scheme on sign out, verifies **AC-8**.
- Contract case: settings and gate schemas reject unknown keys and invalid ids, responses expose only allow listed fields, verifies **AC-9**.
- Verification case: repository suite passes with unit, route, integration, and mobile tests, verifies **AC-10**.

## Build plan

Ordered for the Skateboard approach: first make the smallest complete loop work end to end (contracts, then the gate and settings API, then the mobile editor and settings wired to them), then close the integration seams (refresh, theme, session clearing) and verify. No migration is needed because the schema is the confirmed target already.

1. [x] Add strict shared contracts in `packages/contracts`: `src/settings/schemas.ts` (settings response, strict update request, quiet hours time pattern, theme and channel enums) and `src/parent-gate/schemas.ts` (challenge response, verify request with `choiceIndex`, verify response union, cooldown fields), re-export from `src/index.ts`, with boundary tests for valid, invalid, unknown key, and id cases, satisfies **AC-9**.
2. Implement the Parent Gate API feature under `apps/api/src/features/parent-gate/`: application ports and use cases (number word generator, answer hashing, cooldown policy with injected clock, token issuer), Drizzle infrastructure (challenge, state, token repositories) and presentation routes for create and verify, wired once in `apps/api/src/index.ts`; add unit, route, and PGlite integration tests for cooldown persistence, single use, expiry, ownership, and the existing delete consumer, satisfies **AC-5**, **AC-3**.
3. Implement the settings API feature under `apps/api/src/features/settings/`: application read and update use cases, Drizzle repository over `parents`, presentation routes `GET` and `PATCH`, wired in `apps/api/src/index.ts`; add unit, route, and PGlite tests for defaults, partial updates, validation, and parent scoping, satisfies **AC-6**.
4. [x] Extend the mobile API layer: add child mutation calls (`createChild`, `updateChild`, `deleteChild` with the gate token header), settings read and update, and gate create and verify calls using the shared request helper and strict contract validation, with error codes preserved (`conflict`, `gate_required`, `gate_cooldown`, `not_found`, `unauthenticated`); add client tests, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-6**.
5. [x] Build the Parent Gate mobile feature under `apps/mobile/features/parent-gate/`: pure view model for phases (loading, ready, failed, cooldown, passed), a hook owning challenge start, verify, local countdown tick, and hold free, a dialog component using existing design primitives with accessible roles and live regions, and a provider that exposes `requestGate(): Promise<string | null>` to features, satisfies **AC-5**, **AC-3**, **AC-7**.
6. [x] Build the child editor mobile feature under `apps/mobile/features/children/`: pure form module (normalize, validate, dirty check, patch builder), hook for load, save, discard confirmation, delete confirm and gate flow, organisms and molecules (form, delete and discard dialogs, missing and error states), a modal route adapter under `apps/mobile/app/(parent)/`, and entry points from Home (add chip when under five, first run add button) and Settings (edit row), satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**.
7. [x] Build the settings mobile feature under `apps/mobile/features/settings/`: pure view model and optimistic update helper with per field rollback, hook loading settings, a sheet screen with account, theme, reminders, and children sections (no data section), a modal route adapter under `apps/mobile/app/(parent)/`, and a theme preference integration that resolves `light`, `dark`, or `system` for the root theme provider, satisfies **AC-7**, **AC-8**.
8. [x] Close integration seams: invalidate children, home, and settings queries after child mutations, fall back selection when the selected child disappears, clear settings and gate state on sign out or account change, and add component and hook tests for editor, gate, settings, refresh, and session clearing, satisfies **AC-8**, **AC-10**.
9. [x] Run the repository verification suite and fix failures, then record results outside this spec, satisfies **AC-10**.

## Consequences

**Positive**:

- The parent can manage children and preferences entirely from the app, closing the Children and Home feature loop.
- The existing child delete contract becomes reachable through a real server verified gate without changing the delete endpoint or the token format.
- Settings and gate contracts are feature scoped, so spec 12 can add export and delete all data additively.
- No migration or new infrastructure is needed.

**Negative / tradeoffs**:

- The settings sheet ships without export and delete all data, which differs from the inspiration overlay until spec 12.
- Theme preference changes are applied immediately but full dark mode quality still depends on the native Android QA gate already recorded in the scope.
- Reminder settings persist preferences only; actual local notification scheduling belongs to feature 11, so changing them has no visible reminder effect yet.
- The press and hold gate alternative is not available in this pass.
- `parents.email` is only populated when the parent row is created or updated with an email; the current parent resolution does not set it, so the account email may show empty until a later feature fills it from Clerk.

**Neutral**:

- Gate challenge generation and token signing live in the parent gate feature; the existing delete authorization in the children feature stays the consumer and is unchanged.
- Mobile adds modal routes under `(parent)` for the child editor and settings, plus a gate provider mounted at the parent layout.
- The shared mobile request helper currently in the home feature is reused or lifted to a shared API module so children, settings, and gate calls do not duplicate token retry and error parsing.

## Follow-up

- [ ] `parents.email` population: decide whether to copy the Clerk email onto the parent row on parent resolution (needs Clerk user lookup) or leave it null until an account feature. Currently the settings sheet hides the email row when null.
- [ ] Export and delete all data endpoints and their settings sheet controls are delivered by spec 12, including the export delivery channel decision.
- [ ] Press and hold gate alternative (`hold/start`, `hold/complete`) can be added later using the existing `gate_challenges.hold_started_at` column.
- [ ] Local notification scheduling from the persisted reminder settings lands with the weekly check in feature (feature 11).
- [ ] Native Android RTL, keyboard, safe area, and TalkBack QA remains a release gate for the new modal sheets and dialog.
- [ ] `drizzle`, `hono`, `zod`, and the `expo-*` and `clerk-*` skills are installed under `.agents/skills/` but not listed in root `AGENTS.md` `## Agent skills`; confirm which belong in root and which in `apps/api/AGENTS.md` or `apps/mobile/AGENTS.md`.
