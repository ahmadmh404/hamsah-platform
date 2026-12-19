# 07 — Technical decisions

Version 0.1 · Status: Draft · Sources: 03b, 04, 05, 06

| ID | Decision | Status | Reason |
|---|---|---|---|
| DEC-001 | Every repository function takes `parentId`; no unscoped query for parent-owned tables | Proposed | NFR-02; one place to audit |
| DEC-002 | Gate token is an HMAC-signed value with a stored `jti`; bound to parent id; 5 minute life | Proposed | Destructive actions need proof of an adult without a PIN |
| DEC-003 | Parent Gate answers hashed and checked server-side; cooldown stored in DB, not memory | Proposed | Survives serverless restarts; a child cannot reset it by reloading |
| DEC-004 | The optional note is screened and discarded, never persisted | Proposed | Minimizes the most sensitive free text; removes it from export and deletion scope |
| DEC-005 | Guidance snapshot is a JSONB copy at creation | Accepted | Manifest invariant |
| DEC-006 | Check-in due is derived on read from timestamps; the cron job only sends emails | Proposed | State is correct without any scheduler |
| DEC-007 | Content authored as JSON in the repo under `seed/content`, loaded as draft, released by an operator command after lint and reviewer name | Proposed | Reviewable in pull requests; release is an auditable act |
| DEC-008 | Copy lint (banned phrases, sentence length ≤ 14 words, tashkeel only in story captions) runs in CI over `seed/content` and the i18n module | Accepted | design-system §6 |
| DEC-009 | No third-party analytics or session replay in v1 | Proposed | Children's data |
| DEC-010 | Error reporting must drop request bodies and redact names | Proposed | NFR-03 |

## Security checkpoint (and the phase where each first applies)
- Auth on every route via Clerk middleware plus per-route check (phase 1).
- Ownership checks and cross-account tests (phase 2).
- Zod strict on all inputs and outputs; unknown keys rejected (phase 1 onward).
- Gate cooldown and token tests, including replay (phase 4).
- Cron route requires a secret header (phase 5).
- Secrets only in environment variables; none committed (phase 1).
- CSRF: same-site cookies from Clerk plus origin check on mutating routes (phase 1).
- Rate limits on intake submits and gate attempts (phases 3 and 4).

## Safety note terms
The keyword rules for the note live in `seed/safety-note-terms.ar.json`. The initial list is a conservative **draft written by the build assistant, not reviewed by a specialist** (ISS-006); it must be reviewed before launch. A hit is cheap (the parent sees the support screen); a miss is not, so false positives are accepted.

## Configuration
`DATABASE_URL`, `CLERK_*`, `GATE_TOKEN_SECRET`, `CRON_SECRET`, `MUX_PLACEHOLDER_PLAYBACK_IDS` (JSON by context), `MUX_PLACEHOLDER_CAPTIONS_URL`, `EMAIL_API_KEY` (optional), `APP_ORIGIN`.

## Testing
Unit tests for the safety matrix, state machine, gate, due-date calculation, anti-field scan, copy lint. Contract tests per operation. Types, lint and build pass from a terminal. Hand-run checks per phase in 08.

## v2 decisions (Proposed, 2026-12-16)
| ID | Decision | Status | Reason |
|---|---|---|---|
| DEC-011 | The chat message is processed in memory, never persisted, logged or echoed; the extraction output is option ids only | Proposed | NFR-V2-04; smallest possible footprint for parent text |
| DEC-012 | Deterministic screen before any model call; model safety output can only add flags | Proposed | A model must not be able to clear a flag |
| DEC-013 | Provider terms must exclude training on content and limit retention; excluded: free tiers that use content to improve products | Proposed | Children's data outranks cost |
| DEC-014 | Story plans hold ids only; a plan with an unreleased id is rejected by the service and by a database check | Proposed | Makes unreviewed content unservable |
| DEC-015 | All v2 flags default off; changes are audited; a kill switch applies within a minute | Proposed | v1 cannot regress |
| DEC-016 | The evaluation set runs in CI; any safety miss fails the build | Proposed | A missed flag is the worst failure |
| DEC-017 | Outcome counts suppress cells under 10 and have no join to parents or children | Proposed | Aggregate measurement without identifying anyone |
| DEC-018 | Worker uses a service token that can only claim jobs and write results; it holds no database credentials beyond that API | Proposed | Limits what a compromised worker can touch |
| DEC-019 | ffmpeg stays on our server; the encoder binary is never shipped in the app | Proposed | The H.264 encoder is GPL |
Store note: Apple and Google have recently tightened rules on apps that send personal data to third-party AI; verify the current wording and add the disclosure and consent before submitting a build with chat intake (ISS-030).
