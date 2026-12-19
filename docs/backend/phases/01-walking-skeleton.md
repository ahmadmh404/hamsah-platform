# Phase 1 — Walking skeleton

## Goal

A signed-in parent can reach one authenticated endpoint on a real database, and every failure uses the same error shape.

## Why now

Everything else needs auth, a database, migrations and the error contract; proving them with one trivial request is cheaper than discovering a problem in phase 3.

## Behavior (what a person observes)

- Visiting the app signed out leads to the sign-in screen; signing up and in lands on Home.
- A new parent's first request creates their record (FR-ACC-01) and Home reports first-run.
- A request without a session gets the error contract with `unauthenticated` in Arabic.
- A request with an invalid body gets `validation` with field names, nothing stored.
- Migrations apply on an empty database and can be re-run safely.

## Data and operations in play

Entity: parents. Operation: OP-01 in its simplest form (isFirstRun only). Reference: 04 error contract, 05 conventions and the parents table.

## Out of this phase

Children, intake, content, story, gate, reminders, any UI beyond the existing sign-in and a Home placeholder. No analytics. No second database table.

## Rules to watch

NFR-02 ownership scoping pattern established here (repository takes parentId). BR-01 anti-field scan harness created with its first schema. Secrets only in environment variables. No child data in logs.

## Acceptance check by hand

1. Fresh database, run migrations: tables exist, constraints present.
2. Sign up in the browser, land on Home placeholder; a parents row exists with the Clerk id.
3. Call the endpoint with no session: error body has code `unauthenticated` and Arabic message.
4. Send malformed JSON to a mutating placeholder route: `validation`.
5. `types`, `lint`, `build` pass from a terminal.

## Read before starting

03b table BL-001 to BL-007, BL-013; 04 "Style", "Error contract", "Observability"; 05 "Conventions" and "parents"; 07 DEC-001, DEC-009, DEC-010 and "Security checkpoint".
