# 0004. Walking skeleton

**Status:** Proposed architecture · Foundation phase 5 · Implementation not started

## Summary

Connect the existing Clerk sign-in flow, mobile Home, Hono API, shared Zod contracts, Drizzle data layer, and PostgreSQL in one small vertical slice. The first authenticated Home request ensures a parent row exists and returns an explicit first-run state when that parent has no children. Requests without a valid Clerk session return the existing Arabic error envelope. This phase creates no children: child creation belongs to Children & Home (scope feature 6).

## Context

The scope's phase 5 definition calls for sign-in, a child creation path, first-run Home, and a consistent unauthenticated error. The existing phase behavior note also names malformed input validation and migration repeatability. The current app has a working email-code Clerk flow and a Home placeholder; the API has health, Clerk middleware, rate limiting, logging and an error handler. Shared contracts currently lack OP-01 Home contracts. The v1 data model has a `parents` table and uses Clerk user ID as its external identity.

The walking slice should prove authentication forwarding and API/database wiring without pulling in the full child feature. Therefore child creation is deliberately represented by an empty first-run response; adding a child is the next feature slice. This resolves the conflict between the scope's broad phase summary and the narrower behavior plan, and keeps phase 5 thin.

The previous database credentials were quarantined after exposure. The user reports Neon was reset to v1, but this environment has not independently verified the target schema or migration journal. Architecture can proceed against the tracked baseline and disposable PostgreSQL. No live database migration or write is part of this spec.

## Goals

- Authenticated mobile Home calls one real API operation and renders loading, first-run empty, populated-empty-for-skeleton, and error states clearly.
- The API derives identity only from verified Clerk middleware context.
- The first Home request idempotently ensures a parent row keyed by Clerk user ID.
- A new parent receives `isFirstRun: true` when there are no children; an existing parent with no children has the same response in this phase.
- Every API error uses the existing `{ error: { code, message_ar, fields? }` envelope, including unauthenticated and validation failures.
- A tracked migration can be applied to an empty disposable PostgreSQL database and migration application behavior is documented and repeatable.
- No names, child data, request bodies, credentials or auth tokens enter logs.

## Non-goals

- Creating, editing, listing or deleting children; child cap enforcement.
- Conversations, intake, safety screening, guidance, story, gate or reminders.
- Changes to Clerk sign-in or account lifecycle beyond obtaining and forwarding the current session token.
- Live Neon reset, schema repair or migration-history reconciliation.
- Analytics, session replay, crash SDKs or any third-party child-data collection.

## Chosen architecture

### Request flow

1. The signed-in mobile Home obtains a fresh Clerk session token through the Clerk SDK and sends `Authorization: Bearer <token>` to the configured API base URL. The API base URL is public configuration; no server secret ships in the app.
2. Hono request logging assigns a request ID without recording headers or bodies. Public health remains outside authentication.
3. Clerk middleware verifies the bearer token with the Clerk backend and places the verified Clerk user ID in request context. All non-health product routes require this context.
4. `GET /api/home` delivery validates query input with a strict shared Zod contract, calls the Home application/service operation with the verified Clerk user ID, then validates/maps the response through the shared response schema.
5. The service calls a parent repository operation `ensureForClerkUser(clerkUserId)`. The database enforces uniqueness on `parents.clerk_user_id`; use an atomic insert-on-conflict-returning (or equivalent) so simultaneous first requests converge to one row. This internal operation accepts Clerk ID only from trusted request context, never client input.
6. The service queries for the existence of children using the resulting `parentId` scope. The repository method takes `parentId`; no unscoped parent-owned query is introduced.
7. The service returns the Home first-run DTO. It does not return parent IDs, Clerk IDs, database rows, or private fields.
8. Error middleware maps validation, authentication and unexpected errors to the shared envelope. Unexpected errors are logged with request ID, operation and status only; the client receives a generic Arabic internal message.

### Layer ownership

- **Presentation:** Home screen calls the typed API client and renders loading, empty first-run, and retryable error states. Clerk remains responsible for sign-in UI/session.
- **Delivery:** Hono Home route, query validation, context identity extraction, response mapping.
- **Application/domain:** `getHome` orchestrates parent ensure and child-existence lookup; no Hono or Drizzle imports.
- **Infrastructure:** Drizzle parent and child repositories; Clerk verification middleware; API client transport.
- **Contracts:** strict shared `HomeResponseSchema`, query schema if needed, and existing strict `ErrorResponseSchema`.

## API contract

`GET /api/home`

- Authentication: required Clerk bearer session.
- Query: none for this phase. Reject unknown query keys if strict query parsing is supported by the existing Hono validator setup.
- Success `200`: `{ "isFirstRun": boolean }`.
- `isFirstRun` is true if the authenticated parent has zero children, false otherwise. This phase does not expose child records; a false response is only reachable through seeded/test data until Children & Home lands.
- Errors:
  - `401 unauthenticated`: missing, expired, malformed or invalid session.
  - `400 validation`: malformed/unknown query input if the route accepts query parsing.
  - `500 internal`: storage or unexpected failure, generic Arabic text.
- The response is an explicit allow-list and must not include Clerk ID, parent ID, child fields or persistence metadata.

The existing broader OP-01 Home aggregate in `docs/backend/06-api-data-contracts.md` includes child switcher and situation/check-in cards. It is deferred until those features exist; do not return fake aggregates or invent placeholder domain records in this skeleton.

## Data and migration

- Use only the tracked v1 baseline migration and existing `parents` / `children` schema.
- `parents.clerk_user_id` uniqueness is the concurrency guarantee for parent creation. The service operation is idempotent under retries.
- Parent lookup/creation is by verified Clerk user ID. Child existence is queried with `parentId` and is scoped at repository boundary.
- Migration generation must match the Drizzle schema. Apply through the repository's migration mechanism, not `db:push` against a live target.
- Migration tests use a fresh disposable PostgreSQL-compatible database (PGlite already used for baseline verification); test apply-on-empty and repeat/apply behavior supported by the chosen migration runner. Do not share a developer or production database for tests.
- Before any live migration: rotate exposed credentials, configure fresh ignored env files, confirm exact Neon project/branch, inspect schema and journal read-only, and verify installed Drizzle Kit journal semantics. This is an operational precondition, not a reason to block implementation against disposable DB.

## Mobile behavior

- Keep the existing sign-in flow intact. On authenticated Home entry, fetch the Home contract using a current Clerk token.
- Show a loading state while the request is pending.
- For `isFirstRun: true`, show the existing Arabic Home shell with a clear first-run empty state and the next-step affordance reserved for Children & Home. Do not claim child creation works in this phase.
- For `isFirstRun: false`, keep the skeleton Home placeholder; no fabricated situation or reminder data.
- On network/server failure, preserve the signed-in session and show a localized retry affordance. On `unauthenticated`, allow Clerk token refresh/retry once through the SDK; if still unauthorized, route to sign-in using existing auth behavior.
- Do not persist auth tokens outside Clerk's secure session handling or cache parent/child data in this phase.

## Security and privacy

- Require verified Clerk context on every non-health route; never trust a parent identifier from request parameters or body.
- Keep Clerk secret, database URL and all API secrets server-side. The mobile bundle contains only the Clerk publishable key and API URL.
- Use explicit strict input and output schemas. Reject unknown keys where applicable.
- Logs may contain request ID, operation, status, duration and an internal parent identifier only if the existing logging policy requires it. Never log request headers, bearer token, bodies, emails, names or child data. Prefer omitting parent identifier in this first endpoint.
- No analytics, session replay, third-party crash reporting or child-data telemetry.
- Do not add CSRF machinery for native bearer-token requests; if a browser client is added later, define its origin and cookie threat model then. CORS is not needed for the native app.
- Rate limits remain the existing coarse IP/session middleware. Avoid introducing a new per-parent policy for the read-only request without evidence it is needed.

## Failure handling

- Clerk verification failures return `unauthenticated`, never an internal error.
- A DB failure during ensure/query does not return a success-shaped empty Home. Return `internal` and log a sanitized error with request ID.
- Concurrent first requests must not create duplicate parents; unique constraint plus atomic upsert is required.
- Unexpected repository results are treated as internal failures; do not silently manufacture a parent ID.
- Client network errors have a retry path and do not clear a valid Clerk session.

## Verification and acceptance

Automated coverage:

- Shared contract accepts exactly the response shape and rejects extra response fields.
- No auth header returns the standard Arabic `unauthenticated` envelope; invalid/expired token follows the same contract.
- Authenticated first Home call inserts or finds exactly one parent and returns `isFirstRun: true`.
- Repeated and concurrent first calls return the same logical first-run result and leave one parent row.
- A parent with a seeded owned child returns `isFirstRun: false`; a child belonging to another parent does not affect the result.
- Database errors return the error contract and do not leak SQL, credentials or identifiers to the client.
- Migration applies on an empty disposable database and the documented repeat path does not duplicate/fail unexpectedly.
- Mobile tests cover loading, first-run, non-first-run and retryable error rendering; no API response secrets or identifiers appear in UI.

Manual acceptance:

1. Sign up or sign in using the existing email-code flow and land on Home.
2. Confirm the authenticated Home request succeeds and a single `parents` row exists for the Clerk user ID in the confirmed disposable/dev database.
3. Confirm the new account displays the Arabic first-run empty state.
4. Call `GET /api/home` without a session and confirm HTTP 401 with `error.code = "unauthenticated"` and Arabic `message_ar`.
5. Force an API/database failure and confirm Home shows retry, while logs and response contain no request body, token, email or child data.

## Implementation sequence

1. Confirm local schema files and generated baseline are the intended v1 model; use only a disposable DB for integration work.
2. Add Home request/response schemas to `@hamsa/contracts` and contract tests.
3. Add parent ensure and scoped child-existence repository operations, with concurrency-safe SQL and focused integration coverage.
4. Add the thin Home service and authenticated Hono route; export/mount routes under the API root and preserve public health behavior.
5. Wire Home to the typed API client and Clerk token getter; implement loading/empty/error states using current design primitives.
6. Add end-to-end route/service tests and migration-runner verification using disposable PostgreSQL.
7. Run the project’s requested verification commands and record implementation completion separately from this architecture spec.

## Decisions and deferred questions

- **Home contract is intentionally narrow:** `{ isFirstRun }` until child and situation features land. This is an additive path toward OP-01 and avoids mock domain data.
- **Parent creation happens on first authenticated Home read:** accepted as the simplest FR-ACC-01 behavior. Database uniqueness makes it retry-safe.
- **Child creation is out of phase:** the scope summary mentions it, but its own feature is phase 6 and the behavior plan excludes it. Resolve by making phase 5 prove first-run only; phase 6 owns child creation.
- **Live database confirmation is pending:** do not treat user-reported reset as independent verification. It does not block this spec or disposable DB implementation.
- **Migration journal approach:** use the tracked migration and the installed runner’s supported journal. Verify exact Drizzle Kit behavior before applying to any already-initialized database; no hand-written journal reconciliation is specified without that verification.
- **Error localization:** reuse the current centralized Arabic error mapping; do not create route-specific error shapes.

## References

- [Scope — feature 5](../../scope/scope.md#5-walking-skeleton--skeleton--in-progress)
- [Walking skeleton behavior plan](../../backend/phases/01-walking-skeleton.md)
- [Stack and architecture](0001-stack-architecture.md)
- [Data model](0002-data-model.md)
- [Design system and UI foundation](0003-design-system-ui-foundation.md)
- [API and data contracts](../../backend/06-api-data-contracts.md)
- [Backend architecture draft](../../backend/04-backend-architecture.md)
- [Technical decisions](../../backend/07-technical-decisions.md)
