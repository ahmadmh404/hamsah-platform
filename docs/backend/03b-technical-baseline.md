# 03b — Technical baseline

Version 0.1 · Status: Draft · Sources: CLAUDE.md, manifest, 02/02b/03

| ID | Area | Decision | Status | Source / reasoning | Cost to change later |
|---|---|---|---|---|---|
| BL-001 | Topology | Backend inside the same Next.js app (route handlers and server actions) | Proposed | Five days, one team; no separate service needed | Medium |
| BL-002 | Language/runtime | TypeScript strict on Node 20+ | Accepted | CLAUDE.md | High |
| BL-003 | Auth | Clerk, mechanism: Clerk session verified server-side on every operation | Accepted | Manifest names Clerk | Medium |
| BL-004 | Database | Postgres on Neon (serverless) | Proposed | Relational data, cascade deletes, partial unique indexes; free tier fits a pilot. Alt: Supabase (adds BaaS we do not need), SQLite/Turso (weaker for this) | Medium |
| BL-005 | Data access | Drizzle ORM with SQL migrations | Proposed | Typed, thin, plain SQL migrations. Alt: Prisma (heavier client) | Medium |
| BL-006 | API style | Route handlers returning JSON for client calls plus server actions for form submits; one service layer behind both | Proposed | Same code path testable without HTTP | Low |
| BL-007 | Validation | Zod at every boundary, schemas derived from types.ts shapes | Accepted | CLAUDE.md rule | Low |
| BL-008 | Media | Mux for story playback; v1 placeholder playback ids by env | Accepted | Manifest | Low |
| BL-009 | Background work | Daily scheduled job (Vercel Cron) for reminders; story state advance inline in v1 | Proposed | No queue needed for stub | Low |
| BL-010 | Email | Resend (or any transactional provider) | Proposed, deferred | ISS-009 | Low |
| BL-011 | Hosting | Vercel, region closest to launch users | Proposed | Matches Next.js | Low |
| BL-012 | Languages/i18n | Single locale ar; all strings in a typed i18n module | Accepted | CLAUDE.md | Medium |
| BL-013 | Rate limiting | Per-user limits for gate attempts, intake submits | Proposed | Needed for Parent Gate cooldown anyway; stored in DB | Low |

Not decided here: logging stack, error reporting vendor (must not capture child data, see 07), analytics (none in v1).
Open: ISS-007, ISS-008, ISS-009.

## v2 additions (Proposed, 2026-12-16)
| ID | Area | Decision | Status | Source / reasoning | Cost to change later |
|---|---|---|---|---|---|
| BL-014 | Extraction model | A paid-tier provider whose terms say content is not used to improve its products, behind an `ExtractionProvider` interface. Free tiers that train on content are excluded for parent text (Google's pricing page lists its free Gemini tier as "used to improve our products") | Proposed | v2-ai-operations.md | Low |
| BL-015 | Safety screening | Deterministic rules first; model-reported signals unioned in second; explicit safety question always asked | Proposed | v1 rule extended | Low |
| BL-016 | Job queue | A Postgres table claimed with SKIP LOCKED; no Redis | Proposed | Fits Neon, enough for one worker | Low |
| BL-017 | Render worker | One container with ffmpeg 6 and the renderer; runs on an Always Free Arm VM if the account is possible (2 OCPU / 12 GB, idle reclaim risk) else the cheapest VPS or an existing server | Proposed | v2-story-pipeline.md | Low |
| BL-018 | TTS | `TtsProvider` interface; candidate voices tested by listening and licence; clip cache keyed by text and voice | Proposed | pipeline doc | Low |
| BL-019 | Object storage | Cloudflare R2 for kit, clips, manifests, audio-only file; Mux for video as in v1 | Proposed | R2 free tier, no egress fee | Low |
| BL-020 | Operator console | A small web app served by the API behind a Clerk admin role | Proposed | needed for review and flags | Medium |
| BL-021 | Feature flags | A table read per request with a short cache; all v2 flags default off | Proposed | kill switch | Low |
| BL-022 | Evaluation | Labelled files in the repo and a CI job | Proposed | v2-ai-operations.md | Low |
Open: ISS-021 to ISS-030.
