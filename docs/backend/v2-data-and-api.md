# v2 — Data model and API contracts

Version 0.1 · Status: Draft · Extends 05-database-design.md and 06-api-data-contracts.md. Stack as in CLAUDE.md (Hono API, Neon Postgres with Drizzle). Types are from `types.ts` (v2 section).

## Tables (additive; v1 tables unchanged except the listed columns)

**conversations** add: `intake_mode text check in (guided,chat) default guided`, `story_kind text check in (library,composed) default library`, `character_id text null`, `compose_attempts smallint default 0 check <= 2`.

**feature_flags** — `key pk`, `enabled bool default false`, `updated_by`, `updated_at`. Keys: `chat_intake`, `composed_story`, `model_rephrase`, `story_hold_review`, `audio_only`, `co_parent`, `share_card`. Served to the app by OP-24.

**kit_assets** — `id`, `kind (background|character_pose|prop)`, `key unique`, `context null`, `character_id null`, `emotion null`, `storage_key`, `width`, `height`, `status (draft|in_review|released)`, `reviewed_by`, `reviewed_at`. Check: released requires reviewer and date.

**sentence_bank** — `id`, `beat text`, `method text`, `behavior`, `age_band smallint null`, `character_gender text null`, `text_ar text`, `text_hash text`, `version int`, `status`, `lint_passed bool`, `reviewed_by`, `reviewed_at`. Same release check. Unique `(text_hash)` where released.

**audio_clips** — `id`, `sentence_id fk`, `voice_id text`, `text_hash`, `storage_key`, `duration_ms`, `status`, `reviewed_by`, `reviewed_at`. Unique `(text_hash, voice_id)`.

**story_plans** — `id`, `conversation_id fk`, `attempt smallint`, `character_id`, `beats jsonb` (ordered ids: sentence, clip, background, pose, motion; **ids only, no text**). A DB trigger or service check rejects any id that is not released.

**story_jobs** — `id`, `conversation_id fk`, `plan_id fk`, `status (queued|running|succeeded|failed)`, `stage text`, `attempts int`, `run_after timestamptz`, `locked_by text null`, `locked_at null`, `last_error_code text null` (a code, never content), `created_at`, `finished_at`. Index `(status, run_after)`. One active job per conversation (partial unique).

**story_assets** (v1) add: `manifest jsonb`, `audio_url`, `captions_url`, `size_bytes`, `qa jsonb`, `composed bool default false`.

**review_tasks** — `id`, `subject_type`, `subject_id`, `state (open|approved|rejected)`, `reviewer`, `decided_at`, `reason_code`. Used by the console and by hold-for-review.

**audit_log** — `id`, `actor`, `action`, `subject`, `at`, `detail jsonb` (ids and codes, never parent content).

**eval_runs** — `id`, `git_sha`, `dataset_version`, `passed bool`, `metrics jsonb`, `created_at`.

**v2.1:** `households(id, owner_parent_id)`, `household_members(household_id, parent_id, role owner|member)`, `household_invites(id, household_id, token_hash, expires_at, status)`; `children.household_id`. Cascades: deleting a child deletes its situations for all members; removing a member removes only their access.

**Aggregates:** view `outcome_counts(behavior, how_it_went, n)`; the console query suppresses rows with `n < 10`. No join to children or parents.

**Not stored anywhere:** chat message text, extraction output, provider raw responses, story text outside released sentences, any child name in a generated asset.

## Operations (all behind the Clerk session unless noted; same error contract as 06)

| Op | Method and path | Request | Response | Notes |
|---|---|---|---|---|
| OP-20 | POST `/api/children/:id/intake-chat/turn` | `ChatTurnRequest` | `ChatTurnResponse` | Stateless. Flag `chat_intake`. Rate limit 30/day. Deterministic screen, then extraction, then validation. Never returns the message |
| OP-21 | POST `/api/situations/:id/story/compose` | `{ characterId? }` | `StoryPrepStatus` (`kind`, `stage`) | Flag `composed_story`. Creates plan and job; attempts cap 2; `conflict` when exceeded or a job is active |
| OP-06+ | GET `/api/situations/:id` | — | v1 shape; `story` includes `kind`, `stage`; `kidMode.availableModes` | additive |
| OP-08a+ | POST `/api/situations/:id/playback/start` | `{ mode?: PlaybackMode }` | v1 shape plus `audioUrl` when `audio_only` | `audio_only` needs flag and an audio file |
| OP-24 | GET `/api/config` | — | `{ flags: Record<string, boolean>, limits: { chatMaxTurns, chatMaxMessageLength } }` | Cached by the app; defaults to off if unreachable |
| OP-25 | POST `/api/household/invites`, POST `/api/household/invites/:token/accept`, DELETE `/api/household/members/:id` | — | `CoParentInvite` / `HouseholdMember[]` | v2.1; removal needs **Gate** |
| OP-26 | POST `/webhooks/mux` | Mux event | 200 | Signature verified; sets playback id and `story_ready`; no Clerk session |
| OP-27 | POST `/internal/jobs/claim`, `/internal/jobs/:id/stage`, `/internal/jobs/:id/result` | worker token | job or ack | Worker only; service token; never exposed to the app |

**Admin (console, Clerk admin role, separate route prefix `/admin`):** flags, review tasks and transitions, library/sentence/kit/clip lists with lint results and audio playback, job list, eval runs, outcome counts, audit log. Every mutating call writes `audit_log`.

## Behavior notes
- **OP-20:** the server applies the deterministic screen to the normalized message before anything else; a hit returns `{ kind: 'redirect', support }` built from the verified resources table. After the extraction call the server revalidates with Zod and applies BR-V2-02. If the call times out (5 s) or errors, the response is `fallback_to_steps` with the state unchanged.
- **OP-21:** the server resolves the plan synchronously (cheap) and enqueues the job; the response returns immediately with `stage='scenario'`. If the flag is off or attempts are exhausted, it attaches the library or placeholder story and returns `kind='library'`.
- **Worker contract:** claims one job with `SKIP LOCKED`; updates `stage`; writes files to the object store; uploads video to Mux; on success posts the result with QA numbers; on failure posts an error code only. A stuck job (lock older than 10 minutes) is re-queued.
- **Deletion:** the existing delete operations (OP-02d, OP-13b/c) also delete the Mux asset, the audio file and the manifest.

## Types
`ChatTurnRequest`, `ChatTurnResponse`, `ChatIntakeState`, `StoryOptions`, `StoryStage`, `StoryKind`, `PlaybackMode`, `CharacterId`, `CoParentInvite`, `HouseholdMember`, `ShareCardPayload` are in `types.ts` (v2 section). Optional fields were added to `StoryPrepStatus`, `KidModeConfirmDrawer`, `MuxSanctuaryPlayerState`, `SupportCard`, `Conversation` and `OnStartKidMode` so existing v1 code keeps compiling.

## Screen to API mapping (v2)
| Screen | Source |
|---|---|
| 03c-chat-intake | OP-20, then OP-05; fixed copy from i18n |
| 04-situation-view | OP-06, OP-21, OP-07 (retry) |
| overlay:story-options | OP-21 |
| 05-kid-mode-player | OP-08a/b with `mode` |
| overlay:co-parent | OP-25 |
| overlay:share-card | none (card produced on the device from the snapshot) |
