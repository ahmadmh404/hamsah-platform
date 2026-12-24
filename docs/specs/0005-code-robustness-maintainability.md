= 0005. Code robustness and maintainability

**Status:** Proposed

## Summary

Apply the guidelines in `AGENTS.md` to the running Home slice first. Use the resulting pattern for Children & Home and later features as they are built. Preserve the walking skeleton behavior defined in `0004-walking-skeleton.md`.

## Context

1. The Home route already checks query input and validates the outgoing DTO. It also imports the database and creates the repository and service for every request. The app entry point already owns middleware registration and route mounting, which makes it the natural place to wire these dependencies.
2. The Home service already owns a narrow repository interface. Its input and repository IDs are all `string`, and it returns a transport DTO directly. By comparison, the unmounted Children service imports its repository type from the data layer, returns `unknown` for several operations, and has unimplemented methods.
3. `HomeContent` accepts overlapping loading and error flags plus a nullable boolean. Missing data can look like returning Home, while an omitted prop can look like first run. The mobile API client already validates responses, but malformed JSON on a successful response can escape its typed error handling.
4. The existing Home route tests cover the response, query rejection, and missing session. Repository integration tests apply the baseline in PGlite and exercise idempotency, concurrency, and scoping by parent. Their adapter setup currently needs casts between PGlite and the production database type.

## Requirements

1. Keep `GET /api/home`, its strict `{ isFirstRun: boolean }` response, Arabic error envelope, authentication source, query rejection, and parent creation behavior compatible with the walking skeleton. `isFirstRun` is true when the parent has no children.
2. Give new feature modules clear dependency direction, types for meaningful distinctions, explicit missing states, and narrow interfaces. Keep framework and ORM dependencies out of domain and application code.
3. Preserve mobile loading, retry, first run, returning, and session redirect behavior. Keep Arabic copy, RTL layout, accessibility labels, and existing design components.
4. Verify observable behavior at the boundary that owns it. Use deterministic tests for application and presentation logic and exercise SQL with the existing disposable database harness.

## Decision

Use the current Home repository interface as the starting point. Move the active slice into `apps/api/src/features/home/` with `application`, `infrastructure`, and `presentation` modules. Add a `domain` module when the slice has an invariant that needs to be enforced independently. Common HTTP middleware and database setup can stay in their current shared locations.

Apply the pattern to active code one slice at a time. A repo wide rewrite would touch unmounted stubs and active work in the same change. Documentation alone would leave the dependency direction unchecked. Home provides a working baseline and enough coverage to evaluate the pattern before adopting it elsewhere.

## Standard definition

### Dependency direction and responsibilities

```text
API entry point
  wires database repository, use case, and Hono route
Home presentation
  validates request, reads authenticated identity, maps result to the public DTO
Home application
  resolves parent, queries child presence, returns an explicit Home result
Home infrastructure
  implements the application port using Drizzle
```

Presentation and infrastructure both depend on application. Application can depend on domain. Keep the feature interface at the application boundary and return plain readonly results. Normalize the verified Clerk user ID and database parent ID into distinct types at their respective boundaries. Reuse a validated identifier type if the codebase already has one with the same meaning. Keep expected absences explicit and use exhaustive unions when states carry different data or actions. Introduce constructors and validation where a value has a real invariant. Keep a small application result for Home and map it to `isFirstRun` at the HTTP boundary.

Use names that reveal side effects, such as `ensureParentForClerkUser`. Keep comments for decisions the code cannot explain on its own, such as why reading Home can create a parent. Export the route factory, use case, and port only where another module needs them.

### Failure handling and enforcement

Keep the shared HTTP error mapper as the only place that translates server errors to the Arabic envelope. Give unexpected persistence failures a stable type such as `ParentResolutionError` while preserving the generic 500 response. Keep log fields limited to safe operational metadata. Treat malformed JSON and schema failures as a typed client error. Preserve the existing token refresh attempt on 401 and the existing redirect behavior.

Start with ESLint `no-restricted-imports` rules for the migrated feature paths. Prevent Home application from importing Hono, Drizzle, shared transport schemas, database and middleware modules, and outer feature folders. Prevent Home presentation from importing the database or feature infrastructure. If a domain module is introduced, enforce its zero external import rule. Allow the composition root to import all the adapters it wires. Verify the rules against a temporary forbidden import before landing them. Use strict TypeScript for state exhaustiveness and code review for names, module size, and comments. Apply these checks to each feature as it moves onto the standard.

## Build plan

1. **Record the baseline.** Run `pnpm run check` before implementation and record any existing failures. Review Home tests first and fill specific gaps, including generic 500 for a failed persistence operation or invalid outgoing DTO, malformed success JSON on mobile, and the existing 401 retry and redirect behavior. Record how the screen currently handles background refetch so the refactor can preserve it.
2. **Refactor API Home.** Export a route factory that receives the Home use case. Assemble the route and Drizzle repository in `apps/api/src/index.ts`. Move the port and use case into the feature application folder, and the route and repository into their corresponding folders. Preserve the SQL behavior and validate the response before sending it. Test the use case against a small in memory port implementation and route behavior through Hono with injected dependencies. Keep the integration test for concurrent first requests and parent isolation. Check whether a narrow typed database surface can serve both drivers without casts. If the drivers require different types, isolate the existing compatibility cast in test setup.
3. **Tighten mobile and contracts boundaries.** Derive the transport response type from the existing shared schema. Normalize client errors at the fetch adapter. Replace the screen's parallel flags with one readonly state union for loading, error with retry, first run, and returning. Keep the auth guard and redirect in the screen controller. Use the existing screen and client tests to check the state mapping, Arabic output, and retry behavior. Run the contract drift check after changes to the API and client boundaries.
4. **Apply the rules on the next active slice.** Add the import restrictions in the API lint config and run `pnpm run check` after each slice. Apply the same structure when Children & Home is built, replacing its `unknown` returns and inverted repository dependency as real behavior is added. At that point, use the v1 data model and scope to define child invariants and ownership rules. Carry the proven pattern to other features as they become active.

## Acceptance checks

1. The wire response and errors match the current Home tests. Verified session identity remains the only input for resolving the parent, and concurrent requests still yield one parent record. A repository failure yields a generic Arabic 500 response.
2. The Home route depends on the injected use case, and the API entry point owns construction. Lint rejects imports that cross the defined boundaries. TypeScript catches unhandled mobile states.
3. Mobile tests demonstrate loading, retry, first run, returning, malformed response handling, and session redirect. Review the Arabic screen for RTL and accessibility during implementation.
4. `pnpm run check` passes, including lint, typecheck, tests and contract drift. Database tests use disposable test data.

## Follow-up

The implementation order and folder layout are proposed for review. The Home contract and existing feature scope are recorded in `0004-walking-skeleton.md` and `docs/scope/scope.md`.
