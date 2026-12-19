# 02b — MVP scope freeze

Version 0.1 · Status: Draft (Scope proposed, not frozen until approved) · Sources: 02-requirements-specification.md, project-doc.md, manifest 2.1.0

## MVP statement
By 2026-12-20 a parent can sign in, add a child, answer the five-step intake, be safety screened, read a reviewed guidance card, hand the phone to the child for a placeholder story in a locked player, and answer a one-week check-in. Content for as many of the 13 behaviors as have been reviewed is live; the rest show the honest fallback.

## In scope
All Must Have requirements in 02, plus FR-INT-02 (draft autosave) and FR-CHECK-05 (snooze) only if time remains after phase 4. Why: each is on a screen in the manifest or is the product's rule.

## Deferred (trigger for revisiting)
- FR-STORY-03 real story pipeline: after the first pilot week proves the guidance loop; needs TTS and asset decisions (ISS-008).
- FR-CHECK-04 reminder email: ship if an email provider is chosen by 2026-12-18; otherwise the Home reminder card is the only reminder.
- FR-ACC-05 age-out archive: before the first child could turn 6 (months).
- Push notifications: no push infra.
- Specialist slots: feature-flagged off, rendered null.

## Not planned
Child accounts, comments, likes, search, recommendations, scores, streaks, charts, dialects, ages outside 3–5, diagnosis language, runtime LLM generation.

## Dependencies and conflicts
Guidance (FR-GUIDE) depends on released content (FR-CONT-01) and therefore on ISS-004. Redirect screen usefulness depends on ISS-005. Check-in reminder depends on ISS-009.

## Frontend alignment
All 7 screens and 3 overlays map to in-scope requirements (see 06-screen-to-api-mapping.md). Backend-only: content library release, safety rule evaluation, reminder job.

## Quality attributes at MVP level
Applies: NFR-01..04, NFR-06. Deferred: NFR-05 formal availability, load testing beyond a smoke check.

## Extension points (design for, do not build)
Specialist slots (props contract in design-system §5); additional contexts (enum is data in the library, not hard-wired in tables); dialect voiceover (`locale` column on content entries); co-parent sharing (account is a parent; a household table can be added without changing children).

## Rules for later steps
Later documents cover only in-scope items. Scope change needs approval and a revise-and-recheck.

## v2 scope (Proposed, 2026-12-16)
v1 scope above is shipped and unchanged. v2.0 and v2.1 are specified in `v2-requirements.md`; the summary is in the project doc's "v2" section. v2 items are all behind feature flags that default off, so v1 behavior cannot regress. Scope change control above applies: adopting v2 needs the owner's confirmation of the v2 decisions and a revise-and-recheck of 02, 03, 05, 06 and 07 (done as additive sections). Not planned in v2: open AI chat, runtime image generation, voice cloning, child's name or likeness in any asset.
