# Backend specification — همسة (Hamsah)

Version 0.1 · Status: Draft · Source documents: project-doc.md (with 2026-12-14 decisions), CLAUDE.md, screens-manifest.json v2.1.0, types.ts, design-system.md
Changelog: 0.1 first full draft, all steps written in one pass because of the 2026-12-20 target. Gates were collapsed into one review at the end; nothing here is Approved yet.

| Doc                                             | Status           | Read this when                                                               |
| ----------------------------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| issues-log.md                                   | Draft            | Always; it holds the blockers                                                |
| 01-project-analysis.md                          | Draft            | You need the product in one page, including risks                            |
| 02-requirements-specification.md                | Draft            | Writing or testing any behavior                                              |
| 02b-mvp-scope.md                                | Draft            | Someone proposes a feature                                                   |
| 03-domain-specification.md                      | Draft            | Naming entities, states, rules                                               |
| 03b-technical-baseline.md                       | Draft            | Choosing or questioning a technology                                         |
| 04-backend-architecture.md                      | Draft            | Deciding where code lives                                                    |
| 05-database-design.md                           | Draft            | Writing migrations or queries                                                |
| 06-api-data-contracts.md                        | Draft            | Building or calling any operation                                            |
| 06-screen-to-api-mapping.md                     | Draft            | Swapping a screen's mock for real data                                       |
| 07-technical-decisions.md                       | Draft            | Security, config, testing, privacy                                           |
| 08-build-plan.md, phases/01-walking-skeleton.md | Draft            | Starting to build                                                            |
| content-library-spec.md                         | Draft            | Authoring or reviewing Arabic content (critical path)                        |
| v2-requirements.md                              | Draft (Proposed) | Any v2 behavior: chat intake, composed story, audio-only, console, co-parent |
| v2-ai-operations.md                             | Draft (Proposed) | Touching the two AI calls, evaluation set, providers                         |
| v2-story-pipeline.md                            | Draft (Proposed) | Building or costing the story pipeline; free-tier options; measured render   |
| v2-data-and-api.md                              | Draft (Proposed) | v2 tables, operations, worker contract                                       |
| v2-build-plan.md                                | Draft (Proposed) | Sequencing v2 and its gates                                                  |

AI features: none at runtime in v1 (decision 2026-12-14). v2 (Proposed) adds two bounded AI operations; `module-ai-operations.md` is applied in `v2-ai-operations.md`.
