# 0006. Children & Home — Slice 1, Phase 1

**Status:** Implemented · Slice 1 / feature 6 (verification recorded in `docs/scope/scope.md`)

## Summary

Deliver the first usable Home-and-Children slice across the API and the parent Home screen. The API owns authenticated parent-scoped child CRUD, the five-child limit, and a Home read model for the currently selected child. Mobile consumes that API and implements the Home states, child switcher, and Home content/logic represented by `apps/mobile/.inspiration`.

This phase does **not** implement mobile child-management forms or flows: no add/edit/delete sheet, form, confirmation UI, or mutation from Home. It does not implement the child library screen, guided intake, situation detail, check-in flow, or settings/help destinations. Child create/update/delete are API capabilities only. The Home UI may expose navigation callbacks for later flows, but those callbacks do not imply those destinations are delivered in this phase.

## Scope and acceptance

### In scope

- Authenticated API operations for listing, creating, reading, updating, and deleting the caller's children.
- Atomic enforcement of at most five child records per parent; concurrent creates cannot exceed the cap.
- An authenticated Home aggregate for first-run and returning parents, with the selected child's active situation, due check-in, and up to three recent situations when such records exist.
- Mobile Home reads children and the selected-child Home aggregate; renders RTL child chips, selection, Home content and loading/error/empty states; refresh/retry and in-memory check-in snooze behavior follow the inspiration.
- Shared strict Zod contracts for all new request and response DTOs.
- Parent-scoped access, privacy-safe logs, and the existing Arabic error envelope.

### Out of scope

- Mobile child create/edit/delete forms, sheets, confirmations, or API mutations; child library screen.
- Intake, safety screening, content resolution, creation of conversations, guidance, stories, or check-in submissions. Home only reads any existing data needed for its cards.
- Settings/help destinations and their workflows; real navigation destinations for situations, check-in, intake, or library.
- Parent Gate challenge issuance UI/API. Child deletion remains protected by a server-validated Parent Gate authorization; it must not be made ungated to fit this phase (see Security and decisions).
- Archive/age-out behavior, export/delete-account, analytics, push, email, and runtime-generated copy.

### Acceptance

1. API tests prove a parent can create and read children, patch only owned children, and delete only owned children with valid destructive authorization. A foreign parent's child is indistinguishable from a missing child (`not_found`).
2. Two children can be created; the fifth can be created; a sixth is rejected with `409 conflict`, including when concurrent requests race.
3. A child age is exactly 3, 4, or 5; child names and gender follow the persistence constraints/contracts. No `parentId`, Clerk ID, database row, or internal metadata is returned.
4. Home reports first-run when there are no children; otherwise it selects the requested owned child or a deterministic default, returns that child's Home view, and rejects a foreign/unknown `childId`.
5. Home screen tests cover loading, first-run, returning/no situations, active situation, due check-in, child switching, maximum five children, retry/error with and without loaded children, and check-in snooze. Arabic MSA, RTL, accessibility and long names are covered.
6. No child-management mutation or management form is reachable from the phase's mobile Home implementation.

## Context and constraints

- `docs/scope/scope.md` feature 6 calls for child CRUD (maximum five) and a Home aggregate with child chips and the current situation card. The current skeleton `GET /api/home` only returns `{ isFirstRun }`; `docs/specs/0004-walking-skeleton.md` explicitly defers child creation and the wider aggregate until this feature.
- The v1 Drizzle model already has `parents`, `children`, `conversations`, `check_ins`, and `parent_gate_tokens`. `children` stores nullable `first_name` (maximum 20 characters), `age_years` constrained to 3–5, nullable `gender`, `archived`, and timestamps. The model has no database-level child-count constraint; the five-child invariant must be enforced transactionally.
- API has a working Home feature structure (`application`, `infrastructure`, `presentation`), Clerk middleware, centralized errors, and a walking-skeleton Home contract. Child delivery/service/data modules are currently unimplemented scaffolds and are not mounted. Build on the working Home layering; do not preserve the scaffold's `unknown` return types or inverted repository dependency.
- `apps/mobile/.inspiration` is the behavioral and visual reference, not the current app implementation. Its `HomeScreen`, `useHomeScreen`, `buildHomeViewModel`, `HomeContent`, `ChildSwitcher`, types and Home tests define the target interaction/state model. Carry the visual system through the current app's established design tokens and primitives; do not copy the inspiration's separate navigation/theme implementation or its mocks into production.
- In particular, inspiration Home distinguishes total failure from children-loaded/Home-data failure, defaults an invalid selected child to the first child, hides the add chip at five children, shows a check-in even when there is no active situation, caps recent rows at three, and snoozes a check-in locally. Its child editor is explicitly a separate overlay and is not part of this mobile phase.

## Architecture decision

Use the existing four-layer dependency rule. API composition stays at the API entry point; feature application owns ports and orchestration; infrastructure implements ports using Drizzle; presentation owns Hono, auth context, transport validation and DTO mapping. Shared Zod schemas define wire contracts. Mobile presentation calls a typed API adapter and maps wire DTOs to a pure Home view model; components render that model and dispatch callbacks.

```text
Mobile Home route / controller
  ├─ GET /api/children ────────────────┐
  └─ GET /api/home?childId=<selected> ─┤ authenticated bearer requests
                                       v
Hono delivery -> application use case -> feature repository ports
                                       ^                    |
                                       └── Drizzle adapters <-┘

packages/contracts: strict request/response schemas at both HTTP boundaries
```

No Hono, Drizzle, database, or transport-schema imports belong in application/domain code. Repositories accept a trusted `ParentId` on every parent-owned operation. The API derives that ID only from the verified Clerk user ID; no route accepts `parentId` from the client. Mobile receives DTOs, never domain objects or DB rows.

## API design

All endpoints are under `/api`, require a verified Clerk bearer session, and use the existing error response `{ error: { code, message_ar, fields? }`. Reuse centralized error mapping. Validate request and response at the delivery boundary with strict shared schemas. Keep Hono route handlers thin and construct services/repositories once in `apps/api/src/index.ts`.

### Operations

| Method and path                 | Request                                                          | Success                                                                                                                                   | Important failures                                                                                         |
| ------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `GET /api/children`             | None; reject unknown query keys                                  | `{ items: ChildSummary[] }` (all records for the authenticated parent, ordered oldest-created first with ID as deterministic tie-breaker) | `401 unauthenticated`, `500 internal`                                                                      |
| `POST /api/children`            | Strict `CreateChildRequest`                                      | `201 ChildResponse`                                                                                                                       | `400 validation`, `409 conflict` at cap, `401`, `500`                                                      |
| `GET /api/children/:childId`    | UUID path                                                        | `200 ChildResponse`                                                                                                                       | `400 validation`, `404 not_found`, `401`, `500`                                                            |
| `PATCH /api/children/:childId`  | Strict non-empty `UpdateChildRequest`                            | `200 ChildResponse`                                                                                                                       | `400 validation`, `404 not_found`, `401`, `500`                                                            |
| `DELETE /api/children/:childId` | UUID path and valid one-time Parent Gate token in `X-Gate-Token` | `200 { ok: true }`                                                                                                                        | `400 validation`, `401`, `403 gate_required`, `404 not_found`, `429 gate_cooldown` where applicable, `500` |
| `GET /api/home?childId=<uuid>`  | Optional selected child UUID; reject unknown query keys          | Strict `HomeResponse` for the selected child; without children, explicit first-run response                                               | `400 validation`, `404 not_found` for a child not owned by caller, `401`, `500`                            |

The child list is intentionally separate from `GET /api/home`: mobile can keep the switcher visible if the selected child's Home request fails, matching the inspiration's partial-failure state. It also avoids returning every child's conversation data on every Home load. Home's optional child ID selects only the requested child's aggregate. If omitted, the server picks the first child by the same stable list order and returns its ID. Do not persist selection on the server or in local storage in this phase.

### DTOs and contract rules

- `ChildSummary`: strict allow-list `{ childId: UUID, firstName: string | null, ageYears: 3 | 4 | 5 }`.
- `ChildResponse`: strict allow-list `{ childId: UUID, firstName: string | null, ageYears: 3 | 4 | 5, gender: 'boy' | 'girl' | null }`. Do not expose `parentId`, Clerk ID, `archived`, or database timestamps through these feature DTOs.
- `CreateChildRequest`: `{ firstName?: string | null, ageYears: 3 | 4 | 5, gender?: 'boy' | 'girl' | null }`.
- `UpdateChildRequest`: at least one of `firstName`, `ageYears`, `gender`; omitted properties remain unchanged, explicit `null` clears optional first name/gender. Trim first names before validation/storage; reject empty-after-trim strings rather than persisting whitespace. Enforce the existing 20-character maximum after trimming. These semantics should be reflected in Zod and domain tests.
- `HomeResponse`: strict allow-list `{ isFirstRun: boolean, selectedChildId: UUID | null, activeSituation: ActiveSituation | null, checkIn: CheckInReminder | null, recent: RecentSituation[] }`. First-run has `selectedChildId: null`, null cards and an empty list. Returning has a selected ID and at most three recent rows. `isFirstRun` is derived from child existence, not client input.
- `ActiveSituation`: `{ conversationId, childFirstName, triggerContext, behaviorType, state, storyStatus, createdAt }` using the closed shared v1 enums. `CheckInReminder`: `{ conversationId, childFirstName, triggerContext, dueAt }`. `RecentSituation`: `{ conversationId, triggerContext, behaviorType, createdAt }`. Names are nullable in storage; map missing names to a neutral localized display label on mobile, not a fabricated persisted name.
- Do not include guidance snapshots, safety signals, reactions, optional intake note, child gender, or unrelated child situations in the Home response. Card labels and Arabic copy are resolved by mobile presentation from closed enums and local copy, following the inspiration.
- Extend or replace the existing `HomeResponseSchema` rather than creating competing Home transport types. Update contract tests and the mobile client together. Keep strict response validation; malformed/extra fields are a client/API contract error, not silently accepted data.

### Home read-model rules

- Resolve/ensure the parent from verified Clerk identity using the existing concurrency-safe parent operation. Scope all child and conversation reads to that `ParentId`.
- For no child ID, choose the first child by the list's stable order. A supplied ID must be a UUID and belong to this parent; otherwise return `not_found` (do not reveal foreign-child existence).
- Query only conversations for the selected child. Select the most recent non-terminal conversation for the active card; terminal `closed`, `redirected`, and `fallback_no_template` records are not active cards. Check-in is independently present when its due time is at or before the injected/current clock, the conversation is eligible for a check-in, and no terminal check-in (answered/dismissed) exists. This supports the inspiration edge case where a due check-in exists without an active card.
- Return up to three newest prior conversations, excluding the active card, newest first. The data-access query should bound work/output rather than fetch an unbounded conversation history.
- Keep time comparison in a small application/domain policy with an injectable clock; SQL/repository supplies narrowly scoped records and applies parent/child constraints. Do not create reminder rows, change conversation state, or write snooze data as a side effect of GET.
- If there are no eligible situations, return null cards and `recent: []`; mobile derives the calm empty-state card. Do not synthesize sample situations.

### Child invariants and concurrency

- All child repository methods require `ParentId`; lookup, update and delete predicates include both `parent_id` and child ID. An unowned child maps to the same `not_found` as a missing one.
- Creation validates the age and optional fields, then in one transaction locks the owner parent row (`SELECT ... FOR UPDATE` or the equivalent supported by the actual Drizzle adapter), counts all child rows for that parent, rejects at five, and inserts. Locking the same parent serializes parallel creates; the repository returns the committed inserted row. A preflight count outside the transaction is not sufficient. Count archived rows too: age-out/archive behavior is deferred, and archiving must not silently bypass the v1 account cap.
- Updating is parent-scoped and cannot change ownership or IDs. Delete is parent-scoped and relies on the existing FK cascades to remove child-owned conversations/drafts and their dependent records.
- Do not add an arbitrary database constraint or schema migration for a cross-row count. Add a migration only if verification finds a real schema gap; keep generated SQL tracked and test it on the disposable PostgreSQL-compatible harness.

## Mobile Home design and state

### Data flow

- Use Clerk's current token through the existing typed API-client pattern. Keep the existing one-time uncached-token retry on 401 and existing sign-in redirect behavior. Never place secrets or raw tokens in the mobile bundle/logs.
- Load children and selected-child Home separately. Children query key is parent-session scoped; Home key includes the selected child ID. No child ID is sent when there are no children. A selection change selects locally and refetches only that child's Home aggregate; discard stale results for previous selections. If a previously selected ID is no longer in the list, fall back to the first child, otherwise to first-run.
- Keep selected child and snoozed check-in IDs in memory only. Snoozing hides that check-in for the current Home mount/session, matching `useHomeScreen`; it does not call the server, mutate `snoozedUntil`, or imply durable reminder scheduling. Clear in-memory Home/child query data on sign-out/account change.
- Do not integrate child create/update/delete mutations. Keep any add-child callback as a boundary seam only if a later route can supply it; this phase must not render an enabled dead CTA or a fake success. The first-run screen remains informative and does not show a working add-child form/action. A parent can observe a non-empty Home after a child has been created through the API.

### View model and states

Use one pure, typed view-model builder (or equivalent exhaustive discriminated state) based on the inspiration's `HomeSnapshot`/`buildHomeViewModel`, adapted for split queries and production DTOs. Rendering remains in components.

- `loading`: skeleton, no child chips, disabled actions while child data has not resolved.
- `first_run`: no children; show the Arabic first-run card, no switcher and no bottom new-situation CTA. Do not claim a child can be added in this mobile phase.
- `children_error`: child list unavailable; show retryable error with no chips and safe disabled Home actions.
- `home_error`: child list is ready but selected-child aggregate failed; keep chips and current selection visible, show retryable Home error, and do not discard the loaded child data.
- `ready`: render selected child's Home data. An active card, due check-in and recent list are independent: a check-in can render without an active card; no active/check-in/recent shows the calm empty-state card. Cap recent rows at three defensively in the view model even though the API already bounds them.
- Selecting a chip updates selected child and Home content. Invalid selected ID falls back to the first child. Hide the add-child chip/action when there are five children; because child creation UI is out of scope, do not render a working add-child affordance at lower counts either.
- Keep callbacks for future destinations at the Home component boundary (open active/recent situation, start intake, open check-in, open library, settings/help) but do not build their destination screens or workflows here. Only render controls that have a valid destination in the current application; otherwise present read-only content rather than a misleading action.

### Visual/accessibility direction

Use `apps/mobile/.inspiration/.stitch/designs/01-home--v5.html` and the inspiration React Native screen/components as references for the calm single-column Arabic Home, greeting/header actions, child chips, card hierarchy, skeleton, first-run, error, active situation, check-in, recent rows and bottom action bar. Integrate with the current app's Expo Router, Clerk, TanStack Query, theme tokens, font setup and shared UI primitives; do not transplant mock data, `ScenarioSwitcher`, React Navigation, the inspiration ThemeProvider or separate theme tokens. Preserve RTL logical layout, Arabic MSA, safe areas, meaningful accessibility labels/roles, selected-chip state, busy/error announcements, and touch targets. Long Arabic names and five-child horizontal scrolling must remain usable.

## Security and privacy

- Clerk verification remains on every non-health route. Parent identity comes only from the verified middleware context. Do not accept/log parent IDs, auth headers, body contents, names, or child data in logs.
- Repository ownership scoping is mandatory, including counts and joins. Home returns only the selected child's summary data; list endpoint returns summaries, not child-owned history.
- Child deletion is destructive and cascades conversations/drafts and their descendants. Require a short-lived, one-time, parent-bound Parent Gate token as specified by `docs/backend/07-technical-decisions.md` DEC-002; verify and consume it server-side atomically, never trust a client boolean. Gate token issuance/challenge interaction is not delivered here. Until a valid authorization can be obtained, deletion must fail closed. Do not expose tokens in response/logs.
- Use strict allow-list DTOs and shared Zod contracts. Do not log request bodies or include SQL/errors/identifiers in client error messages. Unexpected errors remain generic Arabic `500` via shared middleware; log only safe operation metadata/request ID.
- No analytics, ads, session replay, third-party crash SDKs, or child-data telemetry. No local persistence of Home/child data in this phase.

## Error mapping

| Condition                                                   | HTTP / code                                                              | Behavior                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Missing/invalid Clerk session                               | `401 unauthenticated`                                                    | Shared Arabic envelope; existing mobile refresh/redirect path     |
| Invalid UUID, unknown fields, invalid age/name, empty PATCH | `400 validation`                                                         | Strict boundary validation; field messages only where safe/useful |
| Missing or foreign child ID                                 | `404 not_found`                                                          | Same response to avoid ownership disclosure                       |
| Child cap reached                                           | `409 conflict`                                                           | Stable Arabic explanation; no partial insert                      |
| Missing/invalid/expired/reused/wrong-parent delete token    | `403 gate_required` (or existing gate cooldown contract when applicable) | Fail closed; no deletion                                          |
| Storage/unexpected failure                                  | `500 internal`                                                           | Generic Arabic envelope; sanitized server log                     |

## Verification plan

### Contracts and application/domain

- Child request/response schemas accept only documented fields, UUIDs, ages 3–5, nullable optional fields and reject unknowns. Home response accepts exact shape and caps recent rows.
- Child create/update/name normalization and age invariants are deterministic unit tests. Child cap tests exercise 0, 4, 5, and parallel creation through a real transactional repository, not a mocked count.
- Home use-case tests cover no children, default selection, explicit selection, invalid/foreign selection, due and not-yet-due check-in, terminal check-in, no active card with a due check-in, recent ordering/cap, and clock boundaries.

### API/infrastructure

- Hono `app.request()` tests cover every route, authentication, strict validation, shared Arabic error envelopes, allow-list responses and no execution after invalid input.
- Disposable PostgreSQL/PGlite integration tests cover parent isolation, transactional five-child limit under concurrent inserts, patch/delete not-found scoping, cascade behavior, home selected-child scoping, and no leakage of another parent's child/situation data.
- Delete integration tests cover valid, expired, reused, and wrong-parent Parent Gate authorization. Live Neon mutation is not an architecture/verification step. Before any migration against a live target, follow the credential rotation, target confirmation, and read-only schema/history gates recorded in scope and spec 0002.

### Mobile

- Test view-model derivation and component behavior for every state above, child selection (including switching data and invalid selection fallback), max-five display, long names, check-in with no active card, snooze, retry, partial failure, unauthorized retry/redirect, and sign-out cache clearing.
- Verify RTL document/app direction, Arabic typography/copy, accessibility roles/state, safe-area layout, and controls using the current shared UI primitives. Native Android geometry, keyboard, and TalkBack remain release QA as already recorded in scope.
- After implementation, run repository verification commands (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) and record the results separately from this architecture decision.

## Implementation sequence

1. Confirm the tracked schema/migration baseline and work only against the disposable integration-test database; no live DB writes.
2. Add strict child/Home transport schemas and tests in `packages/contracts`; preserve the existing error contract.
3. Implement typed child domain/application ports and use cases: list/get/create/update/delete, parent scoping, transactional cap, and deletion authorization port. Refactor the current unmounted `unknown` child scaffolds only as needed to place the implemented feature in the adopted `features/<feature>/{domain,application,infrastructure,presentation}` structure; do not do an unrelated repository-wide cleanup.
4. Implement Drizzle repositories and disposable-DB integration tests, including race and cascade cases.
5. Expand the existing Home application/repository/route to return the selected-child aggregate and add the children routes. Wire dependencies once from `apps/api/src/index.ts` and verify Hono route composition.
6. Implement typed mobile clients and Home loader/query adapters for children and selected-child Home; preserve auth refresh/redirect behavior and do not add child mutations.
7. Replace the current placeholder Home UI with the inspiration-driven Home state/view-model/components integrated into current design primitives; add behavior and accessibility tests.
8. Run the project verification suite, review route/copy/security boundaries, and record implementation completion outside this proposed spec.

## Decisions and open dependencies

- **Home data is selected-child-only:** children are listed separately; `GET /api/home?childId` returns only the requested child's cards. This matches the inspiration's switcher while reducing unnecessary transfer of children's data and enabling partial error UI.
- **First-run compatibility:** keep `isFirstRun` from the walking skeleton, extending its response to the strict Home aggregate. Update API and mobile together; do not retain a duplicate narrow response/schema.
- **Child name is nullable:** database already permits unnamed children. The API returns nullable `firstName`; Home maps null/empty to neutral Arabic copy, not an invented name.
- **Five-child rule includes archived rows:** archive/age-out behavior is deferred; records cannot be archived to bypass the limit.
- **Delete gate dependency:** API DELETE is in scope but must fail closed without a verified, parent-bound, one-time token. Gate challenge/token issuance remains Slice 2; the final operational sequence must deploy that issuer before presenting any delete client. This spec does not authorize a temporary ungated delete.
- **Mobile first-run add CTA:** child-management UI is expressly excluded. Keep first-run state informative; do not ship a fake or nonfunctional create CTA. The API can be exercised independently, after which Home renders the created child.
- **Situation/check-in production records:** Home reads and presents only records already created by later workflows or test fixtures. Creation and modification of those records remain outside this phase.
- **Architect skill availability:** the repository references `.agents/skills/architect/`, but no architect skill files are present in this checkout or the configured local skills folder. This proposal follows the project's architecture boundaries and existing specs instead; install/restore the skill if its specific workflow must be applied verbatim.

## References

- [Scope — feature 6, Children & Home](../../scope/scope.md#6-children--home--slice-1)
- [Stack and architecture](../foundation/0001-stack-architecture.md)
- [Data model](../foundation/0002-data-model.md)
- [Code robustness and maintainability](../foundation/0005-code-robustness-maintainability.md)
- [Walking skeleton](../foundation/0004-walking-skeleton.md)
- [API and data contracts draft](../../backend/06-api-data-contracts.md)
- [Technical decisions, including Parent Gate](../../backend/07-technical-decisions.md)
- [Mobile inspiration README](../../../apps/mobile/.inspiration/README.md)
- [Inspiration Home screen](../../../apps/mobile/.inspiration/src/screens/HomeScreen.tsx)
- [Inspiration Home behavior/view model](../../../apps/mobile/.inspiration/src/utils/homeViewModel.ts)
- [Inspiration Home behavior tests](../../../apps/mobile/.inspiration/__tests__/HomeScreen.test.tsx)
- [Inspiration Home visual v5](../../../apps/mobile/.inspiration/.stitch/designs/01-home--v5.html)
