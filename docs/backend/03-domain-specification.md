# 03 — Domain specification

Version 0.1 · Status: Draft · Sources: 02, manifest 2.1.0, types.ts

## Entities

- **Parent** (clerkUserId, theme, reminder settings). Owns children.
- **Child** (firstName, ageYears 3|4|5, gender boy|girl). Belongs to one parent. No surname, photo, birth date.
- **Conversation** (UI: situation). Owns an intake snapshot (enums only), safety outcome, optional guidance snapshot, a story, watchedAt, check-in.
- **ContentEntry** (library; one per behavior; versions; status draft|in_review|released; per-age and per-gender variants inside).
- **StoryAsset** (one per conversation: status, muxPlaybackId, captionsUrl, durationSeconds; v1 stub points to a placeholder).
- **CheckIn** (one per conversation: howItWent, whatYouUsed, nextStep, answeredAt or dismissedAt).
- **ParentGateChallenge** (server issued, short lived).
- **SupportResource** (verified helplines by region and category).
- **IntakeDraft** (enums only, per child, deleted on submit).

## Aggregate boundaries

Parent → Child → Conversation (with StoryAsset and CheckIn inside the Conversation aggregate). ContentEntry and SupportResource are reference data, not owned by a parent. Deleting a Child deletes its Conversations.

## State machine (authoritative; matches manifest)

intake_in_progress → safety_screening → {redirected | fallback_no_template | guidance_ready}
guidance_ready → story_rendering → {story_ready | story_failed}; story_failed → story_rendering (retry)
story_ready → story_watched (playbackEnded)
{story_watched via watchedAt+7d | any non-redirected pre-watch state via createdAt+7d} → checkin_due → closed (submit or dismiss)
Computed rule: checkin_due is derived on read from time, then persisted when first observed or by the reminder job. Redirected and fallback states never reach checkin_due.

## Safety matrix (deterministic)

| Input                                        | Outcome                                    |
| -------------------------------------------- | ------------------------------------------ |
| any of someone_was_hurt, child_hurt_self     | redirected, safety_concern                 |
| happens_very_often, developmental_regression | redirected, professional_support_suggested |
| worried_about_safety                         | redirected, safety_concern                 |
| note keyword hit                             | redirected, professional_support_suggested |
| parent reaction hit                          | pass, supportSuggestion=true (ISS-013)     |
| none                                         | pass                                       |

Redirect precedence: safety_concern over professional_support_suggested. Age outside 3–5: redirected, age_out_of_scope.

## Business rules

BR-01..BR-06 as in 02. Plus BR-07: the resolver key is (behavior, ageYears, gender) → the entry's single released version; two released versions of the same behavior cannot coexist (the latest wins by partial unique index).
BR-08: Anti-fields never appear in any response schema.

## Glossary

Situation = Conversation. Guidance snapshot = card content copied at creation. Released = reviewed and approved for serving.
