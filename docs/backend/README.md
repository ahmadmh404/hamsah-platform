# Backend specification — همسة (Hamsah)

Version 0.2 · Status: Approved · Source documents: project-doc.md (with 2026-12-14 decisions), AGENTS.md, screens-manifest.json v2.1.0, types.ts, design-system.md
Changelog: 0.1 first full draft, all steps written in one pass because of the 2026-12-20 target. Gates were collapsed into one review at the end; nothing here is Approved yet. 0.2 (2026-12-30) records the review outcome: v1 documents are approved, v2 stays Proposed until the owner confirms the five v2 decisions (ISS-021).

| Doc                                             | Status                                                  | Read this when                                                               |
| ----------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------- |
| issues-log.md                                   | Approved                                                | Always; it holds the blockers                                                |
| 01-project-analysis.md                          | Approved                                                | You need the product in one page, including risks                            |
| 02-requirements-specification.md                | Approved                                                | Writing or testing any behavior                                              |
| 02b-mvp-scope.md                                | Approved (frozen)                                       | Someone proposes a feature                                                   |
| 03-domain-specification.md                      | Approved                                                | Naming entities, states, rules                                               |
| 03b-technical-baseline.md                       | Approved                                                | Choosing or questioning a technology                                         |
| 04-backend-architecture.md                      | Approved                                                | Deciding where code lives                                                    |
| 05-database-design.md                           | Approved (v1)                                           | Writing migrations or queries; v1 shape superseded by ADR 0002 for the code  |
| 06-api-data-contracts.md                        | Approved                                                | Building or calling any operation                                            |
| 06-screen-to-api-mapping.md                     | Approved                                                | Swapping a screen's mock for real data                                       |
| 07-technical-decisions.md                       | Approved                                                | Security, config, testing, privacy                                           |
| 08-build-plan.md, phases/01-walking-skeleton.md | Approved                                                | Starting to build                                                            |
| content-library-spec.md                         | Approved (content pending author and reviewer, ISS-004) | Authoring or reviewing Arabic content (critical path)                        |
| v2-requirements.md                              | Draft (Proposed)                                        | Any v2 behavior: chat intake, composed story, audio-only, console, co-parent |
| v2-ai-operations.md                             | Draft (Proposed)                                        | Touching the two AI calls, evaluation set, providers                         |
| v2-story-pipeline.md                            | Draft (Proposed)                                        | Building or costing the story pipeline; free-tier options; measured render   |
| v2-data-and-api.md                              | Draft (Proposed)                                        | v2 tables, operations, worker contract                                       |
| v2-build-plan.md                                | Draft (Proposed)                                        | Sequencing v2 and its gates                                                  |

AI features: none at runtime in v1 (decision 2026-12-14). v2 (Proposed) adds two bounded AI operations; `module-ai-operations.md` is applied in `v2-ai-operations.md`.

## Approval (v1)

Approved as the governing v1 backend documents on 2026-12-30. Approval says the v1 shape is accepted for build; it does not close the open blockers in `issues-log.md`, which stay listed there (content author and reviewer matters ISS-004, support resources ISS-005, the drafted note keyword list ISS-006, and the rest).

Where a later spec in `docs/specs/` refines or replaces a v1 detail, the spec wins for the code that ships: ADR 0002 owns the Drizzle v1 data model (`05-database-design.md` points to it), and the slice specs 0006 to 0009 record what was built. The v1 documents stay as the requirements and contract record.

## Approved v1 doc details worth knowing before you build

- **Accounts and children**: Clerk sign in, parent created on first request, up to five children, delete behind a gate token (`FR-ACC-01..04`). One parent scope on every query (`NFR-02`, `DEC-001`).
- **Intake and safety**: five step guided intake, safety matrix on signals plus keyword screen on the optional note, note discarded after screening (`FR-INT-01`, `FR-SAFE-01..05`, `DEC-004`). Feature 8 (safety screening) owns the real screen and the support screen; feature 7 left a passing port and a placeholder route.
- **Guidance**: released library entry resolved by behavior, age, gender, snapshot written once (`FR-GUIDE-01..04`, `DEC-005`). Feature 9 owns it.
- **Story (v1 stub)**: a configured placeholder playback id per context, retry, guidance never waits (`FR-STORY-01,02`, `FR-KID-01,02`).
- **Parent Gate**: six Arabic number words or press and hold, 60 s cooldown after 3 failures, 5 minute gate token (`FR-GATE-01,02`, `DEC-002, DEC-003`).
- **Check in**: due at watchedAt+7d else createdAt+7d, computed on read, local device reminder only (`FR-CHECK-01..05`, `DEC-006`).
- **Data and settings**: export JSON, delete situation, child, or everything behind a gate token, theme and reminder settings (`FR-DATA-01,02`, `FR-SET-01`).
- **Content library (operator)**: draft, in_review, released, release requires lint passed and a recorded reviewer and date (`FR-CONT-01`, `DEC-007, DEC-008`).
- **Configuration**: `DATABASE_URL`, `CLERK_*`, `GATE_TOKEN_SECRET`, `MUX_PLACEHOLDER_PLAYBACK_IDS`, `MUX_PLACEHOLDER_CAPTIONS_URL`, `APP_ORIGIN` (see `07-technical-decisions.md`). The `CRON_SECRET` and `EMAIL_API_KEY` entries there are not needed in the native stack, because reminders are local and there is no email in v1 (ISS-009).

## v2 planned features (Proposed, 2026-12-16)

Nothing in v2 is approved yet. All five v2 owner decisions in `docs/project-doc.md` are still open (ISS-021), and every v2 item sits behind a feature flag that defaults off, so v1 behavior cannot regress (`NFR-V2-03`). The founding rule for v2 is: **the AI may understand, select and assemble; it may never advise.**

Ships in **v2.0**:

- **Feature flags, config and audit** (V2-0): a `feature_flags` table, `GET /api/config` (OP-24), an `audit_log` table, and an admin shell behind a Clerk admin role. A kill switch takes effect within a minute (`FR-OPS-02`, `DEC-015`).
- **Evaluation harness first** (V2-1): a labelled Arabic test set in CI (OP-04 eval, `FR-OPS-04`). Any safety miss fails the build (`DEC-016`). This phase comes before chat on purpose, because the chat cannot ship until the screen is proven.
- **Chat intake** (V2-2, flag `chat_intake`, default off): `POST /api/children/:id/intake-chat/turn` (OP-20), screen 03c, a confirm card, and fallback to the five steps. Every message is screened by deterministic rules before any model call (`FR-CHAT-02`), the extraction call returns only fixed option ids (`FR-CHAT-03`), the message text is never stored, logged or echoed (`FR-CHAT-07`, `DEC-011`), and there are at most 6 assistant turns plus a 30 per day rate limit (`FR-CHAT-05, FR-CHAT-09`). Model-led chat and open AI advice are out of scope.
- **Kit and sentence bank in the console** (V2-3): review states (draft, in_review, released) for kit assets, sentence bank and audio clips, with lint results and audio playback (`FR-OPS-01`). Release is impossible without lint passed and a named reviewer.
- **Composed story worker and renderer** (V2-4): queue, worker, renderer, QA gates, Mux upload and webhook (OP-26, OP-27). Plans hold ids only (`DEC-014`), QA gates check duration, size, black frames, silence, loudness and captions (`FR-STORY2-06`), and there are at most two attempts per situation (`BR-V2-04`). No runtime image generation.
- **Composed story in the app** (V2-5, flag `composed_story`): `POST /api/situations/:id/story/compose` (OP-21), plain stage text, a character pick from at most 4, and fallback to the library or placeholder story after two failures (`FR-STORY2-08,09`). Guidance is never affected.
- **Audio-only** (V2-6, flag `audio_only`): the pipeline also outputs an audio file; the hand-over drawer offers it; playback continues with the screen locked and ends on the parent prompt (`FR-AUDIO-01,02`).
- **Review hold and pilot tools** (V2-7): hold-for-review mode (`FR-STORY2-12`), a job dashboard (`FR-OPS-05`), outcome counts with cells under 10 suppressed (`FR-OPS-03, DEC-017`), and the audit log of every release, flag change and review decision (`FR-OPS-06`).

Ships in **v2.1**:

- **Co-parent sharing**: a single use invite link valid 48 hours; members see the same situations; removal needs a gate token (`FR-CO-01..03`, OP-25).
- **One page guidance card** produced on the device, child name off by default (`FR-CARD-01`).
- **More behaviors**, one at a time, each with full library, sentence bank and clips (`FR-BEH-01`).
- **Dialect narration voice** if a licensed voice exists; sentence text stays MSA (`FR-DIAL-01`).

Out of scope for v2: open-ended AI coach chat, runtime image generation, any child name or likeness or voice in assets, unlimited or scheduled generation, parent uploaded media, ages outside 3 to 5, diagnosis or a progress score.

Gates before any v2 code: owner confirms the five v2 decisions; provider terms checked for no-training and retention (ISS-024); named people for Arabic evaluation labels, sentence bank, kit art and voice (ISS-022, ISS-023); a listening and licence test of the narration voice (ISS-025); where the render worker runs (ISS-026).
