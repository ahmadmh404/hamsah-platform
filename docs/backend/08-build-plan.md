# 08 — Build plan

Version 0.1 · Status: Draft · Sources: 02–07, frontend pipeline files. Open Critical issues: ISS-004, ISS-005 (they do not block coding, they block launch).

## Frontend first (priority)

UI stages run before the backend: owner runs Stitch (stage 3), then v0 prompts (stage 4) from `v0-prompts.md`, then verify (stage 5). Backend phases 1 to 3 can proceed in parallel because they depend on `types.ts`, not on visuals.

## Schedule to 2026-12-20 (today is 2026-12-15)

| Day    | Frontend                               | Backend / content                                             |
| ------ | -------------------------------------- | ------------------------------------------------------------- |
| Dec 16 | Stitch anchor + screens; v0 prompt 4A  | Phase 1 walking skeleton; **content author starts**           |
| Dec 17 | v0 4B for 01, 02, 03, 04               | Phase 2 children + home; Phase 3 intake, safety, resolver     |
| Dec 18 | v0 4B for 05, 06, 07, overlays; verify | Phase 3 finish; Phase 4 situation, story stub, kid mode, gate |
| Dec 19 | Wire real data behind adapters         | Phase 5 check-in, settings, export/delete; lint of content    |
| Dec 20 | Smoke test on a phone; fix             | Release reviewed entries; go/no-go                            |

## Phases

| Phase                        | Goal                                                          | Covers                                                       | Entities                                          | Depends on                      | Hand-run acceptance                                                                                                            |
| ---------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1 Walking skeleton           | Config, DB, migrations, Clerk, error contract, one round-trip | NFR-02, 04                                                   | parents                                           | none                            | Sign in; GET /api/home returns first-run for a new user; unauthenticated gets the error contract                               |
| 2 Children and Home          | Child CRUD, home aggregate                                    | FR-ACC-01..03, OP-01, OP-02, OP-03                           | children                                          | 1                               | Add 2 children; sixth is refused; Home shows chips                                                                             |
| 3 Intake, safety, guidance   | Submit pipeline end to end                                    | FR-INT-01, FR-SAFE-_, FR-GUIDE-_, FR-CONT-01, OP-04/05/06/11 | conversations, content_entries, support_resources | 2 + at least one released entry | A concerning answer lands on support and stores no guidance; a normal one shows the card; no released entry shows the fallback |
| 4 Story stub, Kid Mode, gate | Playback and Parent Gate                                      | FR-STORY-_, FR-KID-_, FR-GATE-*, OP-07/08/09                 | story_assets, gate tables                         | 3                               | Story ready; player ends on prompt; 3 wrong gate answers cool down 60 s; replay keeps watchedAt                                |
| 5 Check-in, settings, data   | Follow-up and privacy                                         | FR-CHECK-_, FR-DATA-_, FR-SET-01, OP-10/12/13/14             | check_ins                                         | 4                               | Change a due date in the DB: Home shows the reminder; answer it; export; delete all leaves no rows                             |

## Verification plan

- Agent checks itself: types, lint, build, unit and contract tests, anti-field scan, copy lint, cross-account tests.
- You check by hand: each acceptance row above on a real phone at 390 px, night theme, one hand, with 200% text.
- Security checks placed per 07. After each phase that feeds a screen: the screen shows real data, and its empty and error states appear when they should.
- Pre-launch (from the project doc): safety routes a concerning description to support with no guidance; every released entry passes copy lint and has a named reviewer; the player shows no ads or suggestions; every situation has the card; the check-in appears one week after watching; types, lint and build pass.

## Proposed CLAUDE.md additions (not applied)

- I scope every parent-owned query by the authenticated parent and return not-found for anything else, because a child's data must never cross accounts.
- I return only fields in an explicit response allow-list and never any anti-field, because one leaked score or count breaks the product's premise.
- I never serve a library entry that is not released, because content that looks right but is wrong is the product's worst failure.
- I read time from one injectable clock, because due dates and cooldowns must be testable.
- Visual rules live in the design system and overrule generic frontend skills.

## v2

The v2 plan, gates and acceptance checks are in `v2-build-plan.md`. v1 phases above are unchanged.
