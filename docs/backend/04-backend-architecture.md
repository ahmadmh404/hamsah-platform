# 04 — Backend architecture

Version 0.1 · Status: Draft · Sources: 03, 03b (BL-001 to BL-013, mostly Proposed)

## Style

A modular monolith inside the Next.js app. Three layers, dependencies point down only:

1. **Delivery** (route handlers, server actions, Clerk middleware): parse with Zod, authenticate, call a service, map to a response schema. No business rules.
2. **Services** (domain logic, pure where possible): `children`, `intake` (safety screen + resolver + snapshot), `conversations` (state machine), `story`, `parentGate`, `checkIn`, `data` (export/delete), `reminders`.
3. **Data** (Drizzle repositories): every function takes the parent id and filters by it; no function returns another parent's row.
   Reference modules with no I/O: `safety` (rules matrix, note screening), `copyLint`, `i18n`.

## Key flows

- **Submit intake:** validate → load child (scoped) → check age → safety screen on enums and note (note then dropped) → if flagged: store conversation as `redirected` without guidance → resolver finds the released entry for (behavior, age, gender) → none: `fallback_no_template` → found: write conversation with guidanceSnapshot, state `guidance_ready`, create StoryAsset, advance to `story_rendering` and (stub) to `story_ready`. One DB transaction; no external call in this path.
- **Kid playback:** `startPlayback` verifies ownership and story_ready, returns playbackId and captions; `playbackEnded` sets watchedAt once, state story_watched, checkInDueAt.
- **Parent Gate:** `issue` creates a challenge row (answer hashed, expires in 2 minutes); `verify` checks attempts and cooldown, returns a signed 5-minute gate token (HMAC, parent id bound, jti stored once).
- **Reminders:** daily cron selects conversations where due ≤ now and reminder not sent, honoring quiet hours; sends one email; marks sent.

## Where the parts that need care live

- Anti-fields: response schemas are explicit allow-lists (Zod `.strict()`); a test walks every response schema against the manifest anti-field lists.
- Content release gate: a single `getReleasedEntry` function; nothing else queries entries for serving.
- Time: one injectable clock so due dates and cooldowns are testable.

## Error contract

`{ error: { code, message_ar, fields? } }` with codes: `unauthenticated`, `not_found`, `validation`, `age_out_of_scope`, `gate_required`, `gate_cooldown`, `conflict`, `rate_limited`, `internal`. Safety and fallback are not errors: they are successful responses with `state`.

## Observability

Structured logs with request id, parent id (internal), operation name, status. Never: names, notes, guidance text. Error reporting must scrub bodies.
