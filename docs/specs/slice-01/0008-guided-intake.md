# 0008. Guided intake

**Date**: 2026-12-27
**Status**: In Progress

## Summary

This builds the five step guided intake that a parent walks through to describe one behavior situation. The parent picks each answer from lists, never free text only, and can add a short optional note on the last step. Every valid Next press saves the answers as a draft on the server so the parent can resume later. On submit the API creates one conversation, marks it as moving to the safety screen, and drops the optional note after it is handed to screening. Mobile gets the wizard screens, the leave dialog for unsaved answers, and a small placeholder safety screen that the safety screening feature will replace.

This spec is the build contract for feature 7. Feature 8 (safety screening) replaces the screening stub and the placeholder screen, and feature 9 (guidance card) fills the situation screen.

## Context

The scope row for feature 7 describes the bounded five step intake: child's age, optional name, behavior, situation, and what the parent tried. It must be guided, never free text only, and the optional note is screened then discarded and never stored. The done condition is that a parent completes all five steps and reaches the safety screen, and the note is not stored or echoed.

The v1 baseline already contains everything this feature persists. `intake_drafts` holds one draft per child with a jsonb payload constrained to an object without a note key. `conversations` carries the intake enum snapshot, enforces that a behavior belongs to its context, that `nothing_yet` in `parent_reactions` and `none` in `safety_signals` are exclusive, and that no safety result exists while a conversation is in `safety_screening`. No migration is needed.

The mobile inspiration already designs the wizard as a thin screen over one hook and a pure rules module, with copy for every question and option. The current app has Arabic design tokens, shared primitives (`Screen`, `Card`, `Button`, `Text`, `OptionCard`, `TextField`), a `ConfirmDialog`, and a Home screen whose bottom action bar already shows "موقف جديد" as a placeholder. Feature 6 deliberately left intake out, and feature 8 owns the safety rules and support screen.

Children's data applies. The note may contain anything a parent typed, so it must never reach the database, logs, exports, or responses. There is no analytics and no local persistence of intake answers.

> Premise note: your answer to round 4 (question 24) asks the API to write `safety_outcome = 'passed'` on a successful submit while the conversation stays at `state = 'safety_screening'`. The existing `conversations_safety_result_check` constraint forbids a non null `safety_outcome` while `state = 'safety_screening'`. The cross check confirmed the spec must name what the builder writes, so this spec includes a small migration that relaxes that check to allow the pair `safety_outcome = 'passed'` with `state = 'safety_screening'` (a passed screening result recorded while the handoff state stands is a coherent pair, and feature 8 keeps or narrows it). Feature 8 still owns any later state change.

## Requirements

**User stories**:

- As a parent, I want to describe a difficult situation for my child through short guided questions so that I reach calm, suitable guidance without writing a long explanation.
- As a parent, I want my answers saved as I move through the steps so that I can stop and resume without starting over.
- As a parent, I want to leave mid way with a clear choice to save or discard my answers so that I do not lose them by accident.
- As a parent, I want to add a short note if it helps so that screening can see the full picture, knowing it is not kept.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: Five steps and review. The wizard shows five steps. Step 1 picks where the situation happened (the trigger context) and confirms or adjusts the child's age for this situation only (3, 4, or 5, starting from the child's stored age). Step 2 picks one behavior, filtered to the chosen context. Step 3 picks one or more parent reactions, where `nothing_yet` is exclusive. Step 4 picks one or more safety signals, where `none` is exclusive. Step 5 shows a review summary of the chosen answers, a collapsed optional note of up to 140 characters, the scope notice, and the submit action. Changing the context on a later pass drops a behavior that does not belong to it. Next validates the current step and shows a calm inline validation message without saving when the step is incomplete.
- **AC-2**: Per step draft save. Pressing Next on a valid step saves the answers to the server as the child's draft before moving on. While saving, the wizard shows a calming step skeleton, the primary action is disabled, and stale responses are ignored, so double taps are safe. A failed save keeps the answers, shows a save error with a retry action, and leaves the wizard on the target step so retry can complete the move.
- **AC-3**: Resume. Opening the wizard loads the child's draft. With a draft, the wizard opens at the first incomplete step with the saved answers shown; a draft age overrides the child's stored age. With no draft, it starts at step 1 with the child's stored age. A draft load failure shows a calm retry with an option to start fresh. The API returns `{ draft: payload | null }` and sanitizes inconsistent stored values before returning them.
- **AC-4**: Leave with unsaved answers. Leaving the wizard (step 1 Back, the header back icon, or Android hardware back) when there are unsaved changes, a save in flight, or a failed save opens a dialog with save, discard, and keep editing. Save writes the draft through the API and exits on success (showing a retry if it fails). Discard deletes the server draft and exits, even if the delete fails. With no unsaved changes, leaving exits directly.
- **AC-5**: Submit creates a conversation. Submitting sends the full enum intake plus the optional note (trimmed, null when empty) to the API. The API validates behavior belongs to context, the exclusives, and nonempty arrays, then in one transaction inserts one `conversations` row with `state = 'safety_screening'`, the intake snapshot, `age_at_situation`, `safety_outcome = 'passed'` from the screening port, and deletes the child's draft. The insert writes the passed outcome directly; the migration that relaxes `conversations_safety_result_check` (see Build plan) must land before this route. It returns `201 { conversationId, state: 'safety_screening', next: 'safety_screen' }`. A failed submit keeps the answers and shows a retryable submit error; the transaction rollback leaves the last saved draft intact, so leaving after a failed submit is governed by the dirty flag as usual. The wizard replaces its route on success so Back cannot return to it, and lands on the safety placeholder screen.
- **AC-6**: The optional note is never stored or echoed. The draft routes reject an `optionalNote` key with `400 validation`. The submit passes the note only to the screening port in memory; no table row (`intake_drafts`, `conversations`) contains it, no response body echoes it, and log output does not contain its text. The database check that rejects a note in the draft payload stays in place.
- **AC-7**: Parent scoping and child state. Every draft and submit route requires a verified Clerk bearer session and scopes through the resolved parent. A foreign, unknown, or deleted child returns `404 not_found` on draft read, draft write, draft delete, and submit; the wizard shows a calm child not found state with a return to Home action. No route accepts a parent id, and no response returns a parent id, Clerk id, or database row.
- **AC-8**: Limits. Submit is limited to 10 per fixed hour window per parent with an injectable clock, returning `429 rate_limited` with the standard Arabic envelope (via the existing `RateLimitedError`, not the rate limit middleware's inline response shape). Draft writes and deletes rely on the existing global rate limit. Draft delete is idempotent: deleting a missing draft returns `200 { ok: true }`.
- **AC-9**: Contracts and schema typing. Strict Zod schemas live under `packages/contracts/src/intake/` and are re-exported from the package barrel: draft payload, draft save request (no note key allowed), draft response, submit request (with optional note), and submit response. Response schemas are allow lists. The Drizzle `intake_drafts.payload` column is typed with a named payload type derived from the enum unions. Boundary tests cover valid, invalid, unknown key, and id cases.
- **AC-10**: Mobile entry and surface. Home's two entry points navigate to `/(parent)/intake?childId=<selected>`: the bottom action bar (its existing "موقف جديد" button gets a real `onPress` wired to `onStartIntake`) and the empty state card (its action becomes `onStartIntake`). The active situation and check-in cards are not intake entries; their destinations belong to features 9 and 11. The intake screen gets the selected child from the children query cache by `childId`, fetching `GET /api/children` when the cache is cold; a child missing from both is the child not found state. The intake feature lives under `apps/mobile/features/intake/` with `api/`, `data/`, `lib/`, `hooks/`, `components/` (atoms kept in the design system, molecules and organisms added as needed), and `screens/`. Components stay under 300 lines, copy is Arabic MSA with RTL logical layout, and accessibility roles and state are set for options, the progress step, alerts, and the dialog. The Expo Router file `apps/mobile/app/(parent)/intake.tsx` is a thin adapter only.
- **AC-11**: Verification. Unit tests cover the pure intake rules and view model, the submit limiter with a fake clock, and the contract schemas. Route tests cover every intake endpoint, auth, strict validation, the shared Arabic error envelope, and note privacy. PGlite integration tests cover parent scoping, draft upsert and delete, submit transaction (conversation row fields, draft removed, note absent), and the DB note check. Mobile tests cover loading, resume, validation, save and submit failures, the leave dialog, and the child not found state, plus RTL and accessibility. The repository verification suite (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) passes.

<!-- Every task in ## Build plan references the AC(s) it satisfies, and every scenario in
     Critical test scenarios maps to an AC. No AC without a build task; no build task without an AC. -->

## Options considered

### Option 1: Server saved draft with per step save, stubbed screening port, placeholder safety screen

Build the inspiration wizard on the existing schema, save the draft on the server on every valid Next, submit creates the conversation at `safety_screening`, and a passing screening port sets the passed outcome in this pass. The route lands on a minimal placeholder safety screen that feature 8 replaces.

**Pros**:

- Uses the existing `intake_drafts` table, enums, and checks with no migration.
- Matches the scope done condition now and leaves a clean replace point for feature 8.
- Draft survives app restarts and device changes.

**Cons**:

- Two new surfaces (draft API and placeholder safety route) that feature 8 will partially replace.
- Unvalidated answers in a step are lost if the app is killed before Next.

### Option 2: No draft persistence and no placeholder screen

Submit the whole intake in one request and land on Home; resume is out of scope for this pass.

**Pros**:

- Smallest API and mobile build.

**Cons**:

- Drops FR-INT-02 and the existing draft table and the inspiration resume behavior.
- Does not visibly reach a safety screen, so the done condition is only loosely met.

### Option 3: Full screening pipeline inside this feature

Also author the rule based safety screen, decide redirected versus passed, and render the support and guidance outcomes.

**Pros**:

- Closes the whole loop in one spec.

**Cons**:

- Pulls feature 8 into feature 7 and mixes its GA safety tier into a normal feature.
- Needs copy and rule review that belong with the safety screening spec.

## Decision

**Chosen option**: Option 1: Server saved draft with per step save, stubbed screening port, placeholder safety screen

Build the five step wizard on the existing schema, save the draft on the server on every valid Next, submit creates the conversation at `safety_screening` and clears the draft in one transaction, and have the API write `safety_outcome = 'passed'` from an injected screening port that feature 8 will replace. Mobile lands on a minimal placeholder safety screen that feature 8 fills in.

**Implementation skills**: `expo-router` (`expo/skills`, `.agents/skills/expo-router/`) · `expo-native-ui` (`expo/skills`, `.agents/skills/expo-native-ui/`) · `hono` (`honojs/skills`, `.agents/skills/hono/`) · `drizzle` (`drizzle-team/skills`, `.agents/skills/drizzle/`) · `zod` (`anivar/zod-skill`, `.agents/skills/zod/`) · `clerk-expo` (`clerk/skills`, `.agents/skills/clerk-expo/`)

## Rationale

The schema and the inspiration were both shaped for a resumable wizard, and the scope lists draft save as a five step bounded flow, so building on the existing tables is the shortest honest path. Saving per step on Next matches the parent expectation you stated and keeps the leave dialog simple: a single dirty flag against the last saved draft decides whether to ask.

Stopping at the safety screen keeps feature 7 inside its boundary. A passing screening port lets the submit path be complete and typed now, so feature 8 swaps one implementation without changing the route or contract. The optional note is handed to screening in memory and discarded, because the database already refuses to store it and the scope requires it never be kept. Server only draft keeps child answers off the device, consistent with the rule that child data is not persisted locally.

## Feature design

**Data model sketch**: no schema change and no migration. The feature uses existing tables and adds a named payload type for the existing jsonb column.

| Entity                        | Fields used                                                                                                                                                                                                                                           | Notes                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intake_drafts`               | `child_id` PK FK to `children` cascade; `payload` jsonb, default `{}`; `updated_at`                                                                                                                                                                   | One draft per child. Payload keys stay camelCase to match the API and the `optionalNote` check: `ageAtSituation?`, `triggerContext?`, `behaviorType?`, `parentReactions?`, `safetySignals?`. Typed as `IntakeDraftPayload` in Drizzle.                                                                                                                                              |
| `conversations` (insert only) | `id`, `child_id` FK cascade, `state = 'safety_screening'`, `trigger_context`, `behavior_type`, `parent_reactions[]`, `safety_signals[]`, `age_at_situation`, `safety_outcome = 'passed'`, `guidance_snapshot` null, `template_key` null, `created_at` | Behavior valid for context. `parent_reactions` nonempty, `nothing_yet` exclusive. `safety_signals` nonempty, `none` exclusive. `age_at_situation` in 3, 4, 5. The passed outcome is written directly in the submit insert; the migration relaxing `conversations_safety_result_check` (allow `safety_outcome = 'passed'` with `state = 'safety_screening'`) lands before the route. |

> Note for the builder: the `conversations_safety_result_check` constraint forbids a non null `safety_outcome` while `state = 'safety_screening'`. This spec resolves it with a small migration that relaxes the check to allow exactly the pair `safety_outcome = 'passed'` with `state = 'safety_screening'`; the submit insert then writes the passed outcome directly, no two step write. The migration is task 1 in the Build plan and must land before the submit route. Feature 8 keeps or narrows the relaxed check when it owns post screening states.

Relationships: `children` 1:0..1 `intake_drafts`, `children` 1:N `conversations`. Already present; unchanged.

**State transitions**:

- Intake wizard (client): `loading` to `editing` (step 1 to 5) to `saving` (on Next, per step) back to `editing` on success, or to `save_error` on failure; `submitting` to submitted handoff, or `submit_error`; `leave_dialog` overlays any editing or error state. `child_not_found` is terminal until the parent returns Home.
- Draft (server): absent to present on first save, present to replaced on later saves, present to absent on submit (same transaction) or on discard.
- Conversation (server, feature 7 writes only one transition): created at `safety_screening` with `safety_outcome = 'passed'`, written directly in the submit insert. Feature 8 owns later transitions.

**API surface**:

All routes sit under `/api/children/:childId`, require a verified Clerk bearer session, and use the existing error envelope `{ error: { code, message_ar, fields? } }`.

| Endpoint                              | Method | Key inputs                                                                                                                                                                                                       | Key outputs                                                                | Auth   | Key errors                                                   |
| ------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------ | ------------------------------------------------------------ |
| `/api/children/:childId/intake-draft` | GET    | none (reject query keys)                                                                                                                                                                                         | `200 { draft: IntakeDraftPayload \| null }` (sanitized)                    | bearer | `400 validation`, `404 not_found`, `401`                     |
| `/api/children/:childId/intake-draft` | PUT    | strict `IntakeDraftPayload`: optional `ageAtSituation`, `triggerContext`, `behaviorType`, `parentReactions`, `safetySignals`; no `optionalNote` key                                                              | `200 { ok: true }`                                                         | bearer | `400 validation`, `404 not_found`, `401`                     |
| `/api/children/:childId/intake-draft` | DELETE | none                                                                                                                                                                                                             | `200 { ok: true }` (idempotent)                                            | bearer | `404 not_found`, `401`                                       |
| `/api/children/:childId/situations`   | POST   | strict submit: `ageAtSituation` (req), `triggerContext` (req), `behaviorType` (req), `parentReactions` (req, nonempty), `safetySignals` (req, nonempty), `optionalNote` (opt, trimmed, max 140, null when empty) | `201 { conversationId, state: 'safety_screening', next: 'safety_screen' }` | bearer | `400 validation`, `404 not_found`, `429 rate_limited`, `401` |

**Value sourcing** (every value each action produces, computes, or displays names where it comes from):

| Action              | Value produced / displayed                              | Source                                                                                                                                       |
| ------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Draft read          | `draft`                                                 | `intake_drafts.payload` for the child, sanitized (behavior not in context dropped, exclusive answer reduced to itself)                       |
| Draft read          | `draft: null`                                           | absence of an `intake_drafts` row for the child                                                                                              |
| Draft save          | stored payload                                          | request body, validated by the strict contract, written to `intake_drafts.payload`, `updated_at` set to current clock                        |
| Draft save          | child existence check                                   | repository lookup scoped by resolved parent id and `childId`                                                                                 |
| Draft delete        | delete target                                           | `intake_drafts` row by `child_id` scoped through the parent; missing row is still `{ ok: true }`                                             |
| Submit              | `conversationId`                                        | generated `conversations.id` (database default)                                                                                              |
| Submit              | `state`                                                 | constant `'safety_screening'` written to `conversations.state`                                                                               |
| Submit              | `next`                                                  | constant `'safety_screen'` mapped in presentation from the created state                                                                     |
| Submit              | `safety_outcome`                                        | screening port result `'passed'` (feature 7 stub) written to `conversations.safety_outcome`; see Follow-up on state                          |
| Submit              | `age_at_situation`                                      | request `ageAtSituation`, validated 3, 4, or 5                                                                                               |
| Submit              | `template_key`, `template_version`, `guidance_snapshot` | null at this stage (guidance card feature writes them)                                                                                       |
| Submit              | draft removal                                           | delete `intake_drafts` row for the child inside the same transaction as the insert                                                           |
| Submit              | rate limit decision                                     | fixed hour window keyed by resolved parent id, using the injected clock                                                                      |
| Mobile wizard step  | `displayStep`                                           | current committed step, or the target step while saving or after a failed save                                                               |
| Mobile wizard step  | starting step on resume                                 | first incomplete step derived from the sanitized draft (pure `firstIncompleteStep`)                                                          |
| Mobile wizard step  | starting age                                            | child's `ageYears` from the Home/children data, overridden by the draft's `ageAtSituation` when present                                      |
| Mobile wizard step  | validation message                                      | local copy map keyed by the invalid step                                                                                                     |
| Mobile step 2       | behavior options                                        | local `behaviorsByContext[triggerContext]` map in `data/`                                                                                    |
| Mobile review step  | summary lines                                           | draft answers joined with local label maps in `lib/view-model.ts`                                                                            |
| Mobile leave dialog | show or hide                                            | dirty flag comparing current draft against last successfully saved draft, or a failed or in flight save                                      |
| Mobile leave dialog | discard result                                          | `DELETE intake-draft` result, ignored on failure (still exits)                                                                               |
| Mobile handoff      | route target                                            | `/(parent)/safety/[conversationId]` from the submit response `conversationId`                                                                |
| Mobile wizard entry | selected child object                                   | children query cache by route `childId`, falling back to a `GET /api/children` fetch when cold; missing in both is the child not found state |

**Key invariants**:

- The draft payload never contains `optionalNote`. The contract rejects the key and the database check stays.
- Every stored enum combination satisfies the `conversations` checks: behavior belongs to context, `nothing_yet` and `none` are exclusive, arrays nonempty, age in 3, 4, 5.
- Submit inserts the conversation, sets its screening result, and deletes the child's draft in one transaction. A failure rolls all of it back, leaving the last saved draft intact; the mobile dirty flag still governs leaving after a failed submit.
- The note is passed in memory to the screening port only, never written, logged, or returned.
- Draft endpoints are idempotent in effect: PUT replaces the child's single draft, DELETE returns `{ ok: true }` whether or not a row existed.
- All draft and submit queries are parent scoped through the resolved parent id.

**Security model**:

- Every route sits behind the existing Clerk middleware and global rate limit. The parent is resolved from the verified Clerk user id only; no route accepts a parent id.
- Ownership: a child that does not exist or belongs to another parent returns the same `404 not_found` to avoid disclosure.
- No logs include request bodies, the note, child names, or Clerk ids; the existing logging middleware records method, path, status, and duration only.
- Submit rate limit: 10 per fixed hour window per parent, enforced in the intake application layer with an injectable clock. The `429` uses the standard Arabic envelope through the existing `RateLimitedError`; the intake routes do not copy the global rate limit middleware's inline response shape.
- No analytics, ads, session replay, or third party crash SDKs. No local persistence of intake answers; answers live in memory and in the server draft only.
- Children's data applies. The wizard is not tiered separately, but the note handling and scoping rules above are mandatory.

**Configuration required**:

- No new environment variables. The feature reuses `CLERK_SECRET_KEY` (via existing middleware) and the existing `EXPO_PUBLIC_API_BASE_URL` on mobile.

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):

- Happy path: open intake from Home with a child, answer five steps, each Next saves, submit creates the conversation, draft is gone, and mobile lands on the safety placeholder, verifies **AC-1**, **AC-2**, **AC-5**, **AC-10**.
- Validation case: Next on an incomplete step shows a calm message and saves nothing; changing context drops an invalid behavior, verifies **AC-1**.
- Failure case: a draft save failure keeps answers on the target step with retry; a submit failure keeps answers with retry; a draft load failure offers retry and start fresh, verifies **AC-2**, **AC-3**, **AC-5**.
- Resume case: a draft returns at the first incomplete step with its age overriding the child's age; an inconsistent stored draft is sanitized, verifies **AC-3**.
- Leave case: leaving with dirty answers opens the dialog; Save writes the draft and exits; Discard deletes the draft and exits even if delete fails; clean leave exits directly, verifies **AC-4**.
- Privacy case: a submit with a note writes no note to `intake_drafts` or `conversations`, the response has no note text, and captured logs contain no note text; the draft PUT with an `optionalNote` key returns `400 validation`; the DB check still rejects a note payload, verifies **AC-6**, **AC-9**.
- Auth/permission case: missing session returns `401`; a foreign or deleted child returns `404 not_found` on every intake route, and mobile shows child not found, verifies **AC-7**.
- Limit case: the 11th submit within a rolling hour returns `429 rate_limited`; after the window it succeeds; DELETE of a missing draft returns `{ ok: true }`, verifies **AC-8**.
- Contract case: intake schemas reject unknown keys, invalid enums, empty arrays, mixed exclusives, and bad ids; responses are allow lists, verifies **AC-9**.
- Verification case: repository suite passes with unit, route, PGlite, and mobile tests, verifies **AC-11**.

## Build plan

Ordered for the Skateboard approach: first make the thinnest complete loop work (contracts, the check relaxation migration, typed draft column, the intake API, and a minimal mobile wizard wired to it), then thicken with the leave dialog, the placeholder safety route, and full states, then verify. The schema needs one small migration: the check relaxation so the passed outcome can be written at submit.

1. [x] Add strict shared contracts in `packages/contracts/src/intake/` (draft payload, draft save request rejecting a note key, draft response, submit request with optional note, submit response), re-export from `src/index.ts`, and add `IntakeDraftPayload` to the Drizzle schema typing for `intake_drafts.payload`; boundary tests for valid, invalid, unknown key, and id cases, satisfies **AC-9**, **AC-6**.
2. [x] Add the one migration this feature needs: relax `conversations_safety_result_check` so the pair `safety_outcome = 'passed'` with `state = 'safety_screening'` is allowed (all other pairs unchanged). Track the generated SQL, and add PGlite checks for the allowed and still forbidden pairs, satisfies **AC-5**.
3. [x] Implement the intake API feature under `apps/api/src/features/intake/`: application ports and use cases for draft read (sanitize), draft save, draft delete, and submit (validate combinations, rate limit with injected clock, run screening port, transactional insert plus draft delete), Drizzle infrastructure, and presentation routes, wired once in `apps/api/src/index.ts`; unit, route, and PGlite tests for scoping, idempotent delete, submit transaction, note privacy, and the limiter, satisfies **AC-2**, **AC-5**, **AC-6**, **AC-7**, **AC-8**, **AC-11**.
4. [x] Add the mobile intake API client under `apps/mobile/features/intake/api/` calling the four endpoints through the shared request helper with strict contract validation and error codes preserved; client tests, satisfies **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-7**.
5. [x] Build the mobile intake feature under `apps/mobile/features/intake/`: pure `lib/intake-rules.ts` and `lib/view-model.ts`, `data/copy.ts` Arabic MSA copy and label maps, `hooks/use-intake.ts` (wizard state, per step save, submit, dirty flag, leave dialog state), and components (organisms `IntakeStepBody`, `ChoiceStep`, `ReviewStep`, `IntakeInterstitial`, `IntakePrepareError`, `LeaveIntakeDialog`; molecules `IntakeHeader`, `StepProgress`, `IntakeBottomBar`, `AgeConfirm`, `ReviewSummary`, `NoteField`, `StateMessageCard` reuse or local), with a thin route adapter `apps/mobile/app/(parent)/intake.tsx` and unit tests for the pure modules, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-10**.
6. [x] Wire Home entry: pass a start intake handler from `HomeScreen` through `HomeScreenView` to `BottomActionBar` and the empty state card, both pushing `/(parent)/intake?childId=<selected>`; add the placeholder safety route `apps/mobile/app/(parent)/safety/[conversationId].tsx` and screen with the calm "جاري فحص السلامة" message, and make submit replace the intake route with it; component tests for entry, leave dialog, child not found, RTL, and accessibility, satisfies **AC-4**, **AC-5**, **AC-7**, **AC-10**, **AC-11**.
7. [x] Run the repository verification suite (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) and fix failures, then record results outside this spec, satisfies **AC-11**.

## Consequences

**Positive**:

- The parent can describe a situation through guided steps from Home and reach the safety screen, meeting feature 7's done condition.
- The existing draft table, enums, and checks are used as designed; the only migration is the one check relaxation the passed outcome needs.
- Feature 8 can swap the screening port and fill the placeholder screen without changing routes or contracts.

**Negative / tradeoffs**:

- The safety placeholder is a stub until feature 8, and the passed outcome is written before real screening exists.
- Answers typed in a step before Next are lost if the app is killed, because the draft is server only.
- The submit limiter is in memory per process, so it resets on a restart and does not coordinate across instances; acceptable for v1 scale.
- One extra round trip per Next press; a slow network makes each step feel slower.

**Neutral**:

- One small migration relaxes `conversations_safety_result_check` to allow `safety_outcome = 'passed'` with `state = 'safety_screening'`; feature 8 reviews the relaxed check when it owns post screening states.
- A named `IntakeDraftPayload` type is added to the schema module for typing only; runtime validation stays in contracts and the service.
- New routes under `(parent)` for intake and the safety placeholder.

## Follow-up

- [ ] Feature 8 (safety screening) reviews the relaxed `conversations_safety_result_check` when it owns post screening states, and narrows or reshapes the allowed pairs if its rules need that.
- [ ] Feature 8 replaces the passing screening port stub with the real rule based screen and replaces the placeholder safety screen content.
- [ ] Feature 9 (guidance card) reads the conversation created here and writes `template_key`, `template_version`, and `guidance_snapshot`.
- [ ] Archived child handling is not blocked in intake now, because archive is deferred; revisit when archive lands so archived children follow the same not found rule.
- [ ] Native Android RTL, keyboard, safe area, and TalkBack QA remains a release gate for the new intake wizard and dialog.
- [ ] `drizzle`, `hono`, `zod`, and the `expo-*` and `clerk-*` skills are installed under `.agents/skills/` but not all are listed in root `AGENTS.md` `## Agent skills`; confirm which belong in root and which in `apps/api/AGENTS.md` or `apps/mobile/AGENTS.md`.
