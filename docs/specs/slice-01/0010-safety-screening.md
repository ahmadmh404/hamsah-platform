# 0010. Safety screening

**Date**: 2026-12-30
**Status**: Accepted

## Summary

This feature puts the real safety screen in front of guidance. When a parent submits the guided intake, the API decides through deterministic rules (no model, fixed lists) whether the situation stays in scope, reroutes to the support screen with a reason category, or is out of age scope. A redirected conversation is saved with its outcome and reason, and the parent sees a calm support screen built from a reviewed Arabic template and any verified support resources. A passed conversation still waits for the guidance card, which is feature 9.

## Context

The scope row for feature 8 says the screen is rule based and runs before guidance and story. Signs of something more serious route to the support screen and store no guidance. Nothing generates for an out of scope situation. The done condition is that a concerning answer lands on support with no guidance stored, a normal answer reaches the guidance card, and the banned phrase and no fear, no punishment, no shaming rules apply.

The v1 documents already define the rules: a deterministic safety matrix over the five safety signals, a keyword screen on the optional note with an authored and unreviewed term list, redirect precedence, age out of scope, and a support screen with four reason categories. The database already holds `conversations.state`, `safety_outcome`, `reason_category`, `support_suggestion` and `support_resources`.

Feature 7 left a passing screening port stub and a placeholder safety route. The stub always returns `passed`, so today a concerning answer is treated as normal. This feature replaces the stub and the placeholder. It does not write guidance, resolve a template or create a story asset.

Children's data applies. The screening runs on the parent's answers and the transient note. The note is never stored, logged or returned. No model writes anything the parent sees.

## Requirements

**User stories**:

- As a parent, I want a concerning answer to lead me calmly to suitable support so that I get help and never a misleading story or advice.
- As a parent, I want a normal answer to pass screening so that I reach the guidance card.
- As a parent, I want to edit my answers when I am told the situation is outside what this tool covers, so that a misread answer does not end my visit.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: The safety matrix decides the signal cases exactly. `someone_was_hurt`, `child_hurt_self` and `worried_about_safety` produce `state = 'redirected'`, `safety_outcome = 'redirected'`, `reason_category = 'safety_concern'`. `happens_very_often` and `developmental_regression` produce `state = 'redirected'`, `safety_outcome = 'redirected'`, `reason_category = 'professional_support_suggested'`. Any subset of the signals, including `none` alone, behaves by that same mapping. The parent reaction `hit` does not redirect here (it is feature 9's `supportSuggestion`), and the screen writes no `support_suggestion` change.
- **AC-2**: The note keyword screen works on normalised text. The optional note is normalised (tashkeel removed, alef and ya variants folded) and matched against the term list in `seed/safety-note-terms.ar.json`, each term normalised the same way. Any hit produces `redirected` with `reason_category = 'professional_support_suggested'`. The list stays flagged as unreviewed in its file (ISS-006). With no note (null or empty) no keyword rule runs.
- **AC-3**: Redirect precedence is fixed. When more than one rule hits, `safety_concern` wins over `professional_support_suggested`. Exactly one `reason_category` is stored per redirected conversation.
- **AC-4**: Age out of scope is a domain guard. The rule screen treats any `age_at_situation` outside 3, 4 or 5 as `redirected` with `reason_category = 'age_out_of_scope'`, no resources, and `canEditAnswers` true, and a passed conversation is never reachable with an out of scope age. Through the public submit route an out of scope age is already rejected at the contract boundary with `400 validation` (feature 7, FR-ACC-02), so the guard is exercised directly in tests and protects any future caller that bypasses the contract; it never fires through the route today. The `age_out_of_scope` support category still renders correctly when a conversation carries it.
- **AC-5**: Screening runs inside the submit use case before the insert. The rule based screen replaces the passing stub as the `ScreeningPort` implementation. Its full decision (outcome, reason category, support suggestion) is passed into the single transactional insert that feature 7 already performs, so no second write happens. A passed submission is written exactly as feature 7 wrote it: `state = 'safety_screening'`, `safety_outcome = 'passed'`, no reason category.
- **AC-6**: `reason_category` is a Postgres enum. A new enum type with values `safety_concern`, `professional_support_suggested`, `age_out_of_scope`, `template_unavailable` replaces the free text column for `conversations.reason_category`. The column stays nullable; existing rows stay valid.
- **AC-7**: One small migration lands the enum and its column type and nothing else. No new table. The migration is tracked and applies cleanly after the existing baseline and the feature 7 check relaxation, and it is covered by a PGlite check that an out of range value is rejected.
- **AC-8**: A new `GET /api/situations/:conversationId` returns the minimal safety read for the authenticated owner: `{ conversationId, state, safetyOutcome, reasonCategory, messageTemplateId, resources, canEditAnswers, childFirstName }`. `reasonCategory` and `messageTemplateId` are null when the conversation is `passed` (still at `safety_screening`). `resources` is the active verified list for a redirect and empty otherwise. A foreign, deleted or unknown conversation is `404 not_found`. The response is a strict allow list with no risk score, matched keyword, note text, guidance or story fields.
- **AC-9**: A separate `GET /api/situations/:conversationId/support` exists as OP-11. It returns the `SupportCard` shape `{ conversationId, reasonCategory, messageTemplateId, resources, canEditAnswers }` for a `redirected` or `fallback_no_template` conversation, and `404 not_found` for any other state (including a passed one still in screening) and for a foreign conversation.
- **AC-10**: Support resources come from `support_resources`. Only rows where `active = true` and `verified_at` is set and `verified_by` is non blank are returned, mapped to `{ id, label, contactType, value, regionCode }`. The list may be empty; the screen must handle an empty list. No region filter is applied in v1 because the client sends none.
- **AC-11**: Server side copy. Each reason category maps to a fixed `messageTemplateId` (`safety_concern_v1`, `professional_support_v1`, `age_out_of_scope_v1`, `template_unavailable_v1`) from a reviewed server seed file. The Arabic template text lives in a reviewed seed file in the repo (tone: calm, no blame, no alarm, no red) and is matched by id on the client. Nothing is generated by a model.
- **AC-12**: `canEditAnswers` is true for `safety_concern`, `professional_support_suggested` and `age_out_of_scope`, and false for `template_unavailable`. Editing answers returns to the intake wizard for the same child starting fresh (the submit deleted the draft).
- **AC-13**: Screening fails closed. If the screen throws (a bug or unreadable rule data), the submit returns a server error and stores nothing (no conversation row, the draft stays). The screen never silently passes a submission. A missing or malformed term list file fails at startup, loudly, before the server accepts requests.
- **AC-14**: Logging records no content. The only screening log is the conversation id, the decision code and the reason category. The note text, the matched term, the child name and the Clerk id are never logged. The existing request logger keeps its method, path, status and duration shape.
- **AC-15**: Rate limiting is reused. The submit keeps its existing 10 per hour per parent limiter; the read routes add no new limiter and sit behind the existing global middleware.
- **AC-16**: Mobile is a feature first safety module. `apps/mobile/features/safety/` holds the API client, pure view model, Arabic copy and template data, a `hooks/use-safety-loader.ts` loader with a discriminated phase and retry, and components in atoms, molecules and organisms. The route adapter `apps/mobile/app/(parent)/safety/[conversationId].tsx` stays thin and replaces the placeholder screen.
- **AC-17**: The mobile safety screen shows all four reason categories, plus loading, a calm retryable load error, and conversation not found. `safety_concern` and `professional_support_suggested` show the resources layout; `age_out_of_scope` and `template_unavailable` show the centered fallback layout with no resources. Resources that cannot be dialed or opened are dropped. The screen is RTL, uses the shared design tokens and primitives, is never red, and meets the accessibility baseline (header roles, labels, test ids). It shows no child name, guidance, story or matched term.
- **AC-18**: A passed submission reaches the guidance card. Feature 8 writes nothing for the passed branch beyond what feature 7 writes, so the passed conversation stays at `safety_screening` with `safety_outcome = 'passed'` and no guidance snapshot; feature 9 owns the guidance card and its test steps.
- **AC-19**: The existing scope check passes. `pnpm run test`, `pnpm run lint`, `pnpm run typecheck` and `pnpm run check` pass.

## Options considered

### Option 1: Rule based screen inside the existing submit port

Replace the `ScreeningPort` stub with a pure deterministic screen (signal matrix, normalised note keyword match, precedence, age check). Its decision is passed to the existing single submit transaction. A new small GET returns the minimal safety read, OP-11 returns the support card, and a feature first mobile safety module renders the screen.

**Pros**: One write, no duplicated state; reuses the port feature 7 built for exactly this; the documented matrix and its tests are the single source of truth; matches the house pattern in spec 0009.

**Cons**: Adds a `reason_category` enum migration; the screen must be pure and deterministic to keep it testable without infrastructure.

### Option 2: Screen after the insert as a second write

Insert the conversation at `safety_screening` first, then run the screen and update the row in a second write.

**Pros**: The insert stays unchanged from feature 7; the screen can be retried on its own.

**Cons**: Two writes and a window where a redirecting row looks passed or pending; the screen would need its own idempotency and retry rules. Rejected: feature 7's port already runs before the insert.

### Option 3: Keep the screen in a model or classifier

Use a moderation model or classifier to judge the note and signals.

**Pros**: Could catch phrasing a keyword list misses.

**Cons**: v1 has no runtime model; the output would not be testable against the documented matrix; the product decision is "no language model writes anything a parent or child sees". Rejected.

## Decision

**Chosen option**: Option 1: Rule based screen inside the existing submit port

The safety screen is a pure deterministic function over the intake signals, the age, and the normalised note, replacing the passing stub behind the existing `ScreeningPort`, writing one decision in the existing submit transaction, with a Postgres enum for the reason category, a minimal safety GET, OP-11 support GET, and a feature first mobile safety screen.

## Rationale

Weighs the documented matrix and the transient note against the "no model at runtime" and "fail loudly, never quietly" rules. Running the screen inside the existing port keeps one write and one source of truth, and the screen becomes a pure function that tests pin directly. The alternative of screening after the insert adds a second write and a state window that a retry could leave half decided; a model classifier would break the v1 rule and could not be proven against the matrix. The reason category becomes an enum because the four categories are a closed set the API and the client both switch on, and an unrepresentable value is safer than a free string.

## Feature design

**Data model sketch**:

- `conversations` (existing): `state` (enum), `safety_outcome` (enum `passed | redirected`), `reason_category` (changed to enum `safety_concern | professional_support_suggested | age_out_of_scope | template_unavailable`, nullable), `support_suggestion` (boolean, not changed here), `age_at_situation` (smallint, not changed here). No new columns.
- New Postgres enum `safety_reason_category` (named `safety_reason_category`) with the four values. `conversations.reason_category` is retyped to it.
- `support_resources` (existing): read only, filter `active = true` and `verified_at is not null` and `verified_by` non blank. No writes.
- No new entity. No new table.

**State transitions**:

- On submit, the screen returns one decision. `passed` writes `state = 'safety_screening'`, `safety_outcome = 'passed'`, `reason_category = null`.
- `redirected` writes `state = 'redirected'`, `safety_outcome = 'redirected'`, `reason_category = <winning category>`. This is the only state change this feature performs.
- No transition from `redirected` onward is added here; the support screen is read only.

**API surface**:

All routes sit behind the existing Clerk session, the global rate limit middleware and the error envelope `{ error: { code, message_ar, fields? } }`.

| Endpoint                                  | Method | Key inputs                       | Key outputs                                                                                                                  | Auth   | Key errors                                                                        |
| ----------------------------------------- | ------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| `/api/situations/:conversationId`         | GET    | `conversationId` uuid path param | `200 { conversationId, state, safetyOutcome, reasonCategory, messageTemplateId, resources, canEditAnswers, childFirstName }` | bearer | `400 validation`, `404 not_found`, `401`                                          |
| `/api/situations/:conversationId/support` | GET    | `conversationId` uuid path param | `200 SupportCard { conversationId, reasonCategory, messageTemplateId, resources, canEditAnswers }`                           | bearer | `400 validation`, `404 not_found` (not redirected or fallback, or foreign), `401` |

The submit route `POST /api/children/:childId/situations` is unchanged in shape. Its response stays `201 { conversationId, state: 'safety_screening', next: 'safety_screen' }`; the client reads the outcome from the safety GET.

**Value sourcing** (every value each action produces, computes, or displays names where it comes from):

| Action             | Value produced / displayed           | Source                                                                                                        |
| ------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Screen decision    | `outcome` (`passed` or `redirected`) | pure screen over signals, age, normalised note (AC-1, AC-2, AC-4)                                             |
| Screen decision    | `reasonCategory`                     | winning category by precedence, or `null` for passed (AC-3)                                                   |
| Submit insert      | `state`                              | `redirected` when the outcome is redirected, else `safety_screening` (AC-5)                                   |
| Submit insert      | `safety_outcome`                     | decision outcome written to `conversations.safety_outcome` (AC-5)                                             |
| Submit insert      | `reason_category`                    | decision category written to `conversations.reason_category` (AC-3, AC-6)                                     |
| Safety GET         | `conversationId`                     | `conversations.id`                                                                                            |
| Safety GET         | `state`                              | `conversations.state`                                                                                         |
| Safety GET         | `safetyOutcome`                      | `conversations.safety_outcome`                                                                                |
| Safety GET         | `reasonCategory`                     | `conversations.reason_category` (null when passed)                                                            |
| Safety GET         | `messageTemplateId`                  | fixed map from `reasonCategory` to id (AC-11), null when passed                                               |
| Safety GET         | `resources`                          | `support_resources` rows filtered active and verified, empty unless redirected (AC-10)                        |
| Safety GET         | `canEditAnswers`                     | `reasonCategory` is not `template_unavailable`; computed from the stored category (AC-12)                     |
| Safety GET         | `childFirstName`                     | `children.first_name` through `conversations.child_id`, nullable                                              |
| Support GET        | `SupportCard` fields                 | same sources as the safety GET, restricted to `redirected` or `fallback_no_template` (AC-9)                   |
| Mobile loader      | `phase`                              | result of the safety GET: `loading`, `load_error`, `not_found` on 404, or `ready`                             |
| Mobile view model  | `template`                           | client seed table keyed by `messageTemplateId`, falling back to the category's own template id (AC-11, AC-17) |
| Mobile view model  | `resources`                          | `SupportCard.resources` filtered to dialable or openable values (AC-17)                                       |
| Mobile edit action | route target                         | `/(parent)/intake?childId=<childId>`; the child id is read from the loaded safety read (AC-12, AC-17)         |

**Key invariants**:

- A `redirected` conversation always has `safety_outcome = 'redirected'` and a non null `reason_category`. The existing `conversations_safety_redirect_consistency_check` and `conversations_redirect_requires_safety_result_check` enforce the outcome and state; the application enforces the non null category on a redirect.
- A `passed` conversation written while at `safety_screening` has `reason_category = null` and no guidance snapshot.
- Exactly one `reason_category` per redirect; precedence is total (AC-3).
- `reason_category` can only be one of the four enum values, enforced by the Postgres enum (AC-6).
- The note is passed to the screen in memory only. It is never written, logged, or returned (AC-14).
- The screen never returns `passed` on an internal error; the submit fails instead (AC-13).
- Every read query resolves the conversation through `children` to the authenticated parent; foreign is `not_found`.

**Security model**:

- Every route is behind the Clerk middleware; the parent is resolved from the verified Clerk user id only, never from a request param.
- Ownership: a conversation is readable only when its child belongs to the parent; otherwise the route returns the same `404 not_found` to avoid disclosure.
- The safety GET is a strict allow list with no risk score, matched keyword, note text, guidance snapshot, story fields, or screening confidence. The support GET returns only the SupportCard fields.
- Logs record only the conversation id, decision code and reason category (AC-14). No analytics, ads, session replay or third-party crash SDKs.
- Children's data applies. The term list is a server side seed file, not exposed to the client.

**Configuration required**:

- No new environment variables. The term list path resolves from the repo seed directory at startup so a missing or malformed file fails the boot (AC-13).

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):

- Happy path: a normal submission (signals `none`, no note hit) writes `safety_screening` + `passed`, and the safety GET returns `safetyOutcome = 'passed'` with null category and template id, verifies **AC-1**, **AC-5**, **AC-8**.
- Matrix redirect: a submission with `someone_was_hurt` writes `redirected` + `safety_concern`; a mixed submission with `happens_very_often`, `someone_was_hurt` and a note hit saves `safety_concern` (precedence), verifies **AC-1**, **AC-3**, **AC-5**.
- Note redirect: a normal note containing a term (including a tashkeel or alef variant) writes `redirected` + `professional_support_suggested`, verifies **AC-2**.
- Age redirect: an out of scope age writes `redirected` + `age_out_of_scope` with empty resources and editable answers, verifies **AC-4**, **AC-10**, **AC-12**.
- Migration: the enum rejects an unknown category; a redirect row with a valid category inserts and a null category is allowed for passed, verifies **AC-6**, **AC-7**.
- Read allow list: the safety GET and support GET return only their fields; the support GET is `404` for a passed or foreign conversation, verifies **AC-8**, **AC-9**.
- Failure case: a broken term list fails startup; a screen exception returns a server error and leaves no conversation row and the draft intact, verifies **AC-13**.
- Auth/permission: an unauthenticated read returns `401`; a foreign conversation returns `404` on both GETs, verifies **AC-8**, **AC-9**.
- Privacy case: a redirect with a note stores no note text and logs contain none of the note, matched term, child name or Clerk id, verifies **AC-14**.
- Mobile case: the safety screen renders all four categories plus loading, error and not found; resources show only for support categories; unsupported resources are dropped; the screen is RTL and accessible, verifies **AC-11**, **AC-16**, **AC-17**.
- Passed branch: a passed conversation is untouched by feature 8 and stays at `safety_screening`, verifies **AC-18**.

## Build plan

Ordered for the Skateboard approach: first land the smallest complete rule path end to end (the enum migration, the pure screen behind the submit port, the read endpoints), then grow the mobile screen that shows the outcome, then verify the whole suite.

1. [x] Add the `safety_reason_category` Postgres enum and retype `conversations.reason_category`, as one tracked migration generated by Drizzle Kit, and add the PGlite check for the enum values, satisfies **AC-6**, **AC-7**.
2. [x] Add the pure rule screen under `apps/api/src/features/safety/domain/` (signal matrix, normalised note keyword match, precedence, age check) as the `ScreeningPort` implementation, load and validate the term list at startup, and wire it into the intake submit in `apps/api/src/index.ts`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-13**, **AC-14**.
3. [x] Add `packages/contracts/src/safety/` strict schemas for the safety read and the `SupportCard`, re-export from the contracts barrel, and add the reviewed server seed template ids, satisfies **AC-8**, **AC-9**, **AC-11**.
4. [x] Add the safety feature API under `apps/api/src/features/safety/` (application use cases, Drizzle repository, presentation routes for the two GETs) and register it in `apps/api/src/index.ts`, satisfies **AC-8**, **AC-9**, **AC-10**, **AC-12**, **AC-15**.
5. [x] Add the mobile feature `apps/mobile/features/safety/` (API client, pure view model, copy and template data, `hooks/use-safety-loader.ts`, atoms, molecules, organisms) and the thin route adapter replacing the placeholder, satisfies **AC-11**, **AC-16**, **AC-17**.
6. [x] Run the repository suite (`pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run check`) and confirm the passed branch is untouched for feature 9, satisfies **AC-18**, **AC-19**.

## Consequences

**Positive**:

- A concerning answer now redirects and stores no guidance, meeting feature 8's done condition.
- The screen is a pure function behind a port, so the matrix and note rules are tested directly.
- The reason category is a closed enum, so the API and client cannot disagree on a category string.

**Negative / tradeoffs**:

- The keyword note screen has false positives (a shared term like "دم" can redirect a normal note); this is accepted by the product as cheaper than a miss.
- The term list is still unreviewed (ISS-006) and must be reviewed before launch; it currently ships as a draft.
- No region filter on resources yet; the screen shows all verified active rows (ISS-005 still open for real numbers).
- A passed conversation still sits at `safety_screening` until feature 9 changes it, so "passed" is distinguishable from "guidance ready" only by the `safety_outcome` value.
- The enum migration retypes an existing column; on a live database it is a small table rewrite, acceptable at v1 size.

**Neutral**:

- One new tracked migration; no new table.
- The mobile placeholder route and `SafetyPlaceholderScreen` are replaced by the real safety module.

## Follow-up

- [ ] ISS-006: the safety note term list (`seed/safety-note-terms.ar.json`) needs a specialist review before launch.
- [ ] ISS-005: real support resources per region stay pending; the server returns verified active rows and an empty list is handled.
- [ ] Feature 9 (guidance card) owns the passed branch and `supportSuggestion` for the parent reaction `hit`.
