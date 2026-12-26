# 05 — Database design

Version 0.2 · Status: Superseded by [ADR 0002](../specs/foundation/0002-data-model.md) for the v1 implementation · Engine: Postgres · Access: Drizzle · Sources: 03, 04, 0002

Conventions: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, enums as Postgres enums or text with check constraints, all FKs `on delete cascade` down from parents.

## Tables

> Historical draft: consult [ADR 0002](../specs/foundation/0002-data-model.md) for implemented v1 persistence decisions where this draft differs.

**parents** — `id`, `clerk_user_id text unique not null`, `theme text check in (light,dark,system) default system`, `reminder_enabled bool default true`, `reminder_channel text check in (push,email,none) default email`, `quiet_start time default '21:00'`, `quiet_end time default '08:00'`, `email text null`, `last_export_at timestamptz null`.

**children** — `id`, `parent_id fk`, `first_name varchar(20) not null`, `age_years smallint check in (3,4,5) not null`, `gender text check in (boy,girl) not null`, `archived bool default false`. Index `(parent_id)`. App-level cap of 5 per parent.

**content_entries** — `id`, `behavior text not null`, `context text not null`, `version int not null`, `status text check in (draft,in_review,released) not null`, `body jsonb not null` (per content-library-spec), `story_script jsonb null`, `lint_passed bool not null default false`, `reviewed_by text null`, `reviewed_at timestamptz null`, `released_at timestamptz null`. Unique `(behavior, version)`. **Partial unique index `(behavior) where status='released'`** so one released version per behavior. Check: `status <> 'released' or (lint_passed and reviewed_by is not null and reviewed_at is not null)`.

**conversations** — `id`, `child_id fk`, `state text not null` (11 manifest values), `trigger_context`, `behavior_type`, `parent_reactions text[] not null`, `safety_signals text[] not null`, `age_at_situation smallint`, `gender_snapshot text`, `template_key text null` (behavior), `template_version int null`, `guidance_snapshot jsonb null`, `support_suggestion bool default false`, `safety_outcome text null check in (passed,redirected)`, `reason_category text null`, `watched_at timestamptz null`, `check_in_due_at timestamptz null`, `reminder_sent_at timestamptz null`, `snoozed_until timestamptz null`. Indexes `(child_id, created_at desc)`, `(check_in_due_at) where state not in ('closed','redirected','fallback_no_template')`. Check: `guidance_snapshot is null` when state in (redirected, fallback_no_template). The **note is not a column** (DEC-004).

**story_assets** — `id`, `conversation_id fk unique`, `status text check in (queued,rendering,ready,failed)`, `mux_playback_id text null`, `captions_url text null`, `duration_seconds int null check between 120 and 240` (null allowed for placeholder), `is_placeholder bool default true`, `attempts int default 0`.

**check_ins** — `id`, `conversation_id fk unique`, `how_it_went`, `what_you_used`, `next_step` (check constraints on the manifest values), `answered_at timestamptz null`, `dismissed_at timestamptz null`. Check: exactly one of answered_at / dismissed_at is set.

**parent_gate_challenges** — `id`, `parent_id fk`, `type text`, `answer_hash text null`, `choices text[] null`, `expires_at`, `hold_started_at null`, `consumed bool default false`.
**parent_gate_state** — `parent_id pk`, `failed_attempts int`, `cooldown_until timestamptz null`.
**parent_gate_tokens** — `jti uuid pk`, `parent_id fk`, `expires_at`, `used_at null`.

**support_resources** — `id`, `region_code text`, `category text check in (safety_concern,professional_support_suggested)`, `label_ar text`, `contact_type text check in (phone,web)`, `value text`, `verified_by text not null`, `verified_at timestamptz not null`, `active bool`. Rows exist only when verified (ISS-005).

**intake_drafts** — `child_id pk fk`, `payload jsonb` (enums only; no note), `updated_at`. Deleted on submit.

## Integrity and deletion

Cascade: parent → children → conversations → story_assets, check_ins; parent → gate tables, drafts. "Delete all data" deletes the parent row's dependents and the parent record, then the Clerk user via Clerk's API after confirmation. Export builds JSON from owned rows only (no content entries beyond the snapshot already in the conversation).

## Seed and migrations

Baseline migration creates tables and constraints. Seed script loads content entries as `draft` from `seed/content/*.json`, never as released; release is a separate operator command that runs lint and requires `--reviewed-by`. Seed also creates placeholder env mapping for story ids (not in DB).
Migrations are forward-only SQL; destructive changes need a separate approval.

## v2 additions

New tables (`feature_flags`, `kit_assets`, `sentence_bank`, `audio_clips`, `story_plans`, `story_jobs`, `review_tasks`, `audit_log`, `eval_runs`; v2.1 household tables) and new columns on `conversations` and `story_assets` are specified in `v2-data-and-api.md`. Rules carried over: released-only checks, cascade deletes, no parent text or child name in any generated asset, the chat message is never stored.
