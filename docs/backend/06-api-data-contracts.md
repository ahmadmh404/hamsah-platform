# 06 — API and data contracts

Version 0.1 · Status: Draft · Sources: 02, 04, 05, types.ts, manifest 2.1.1
Style: JSON over HTTPS, route handlers under `/api`, Clerk session required on every route except the cron route. Types named below are exported from `types.ts`. Errors use the contract in 04. All responses are allow-lists (Zod strict); nothing on any anti-field list is ever returned. Ownership: every `:id` is checked against the caller; a foreign id is `not_found`.
`Gate` = requires header `X-Gate-Token` (valid, unexpired, unused or within validity; bound to the parent).

| Op | Method and path | Request | Response | Gate | Errors |
|---|---|---|---|---|---|
| OP-01 | GET `/api/home?childId?` | none | `{ switcher: ChildSwitcher, active: ActiveSituationCard \| null, checkIn: CheckInReminderCard \| null, recent: Array<{conversationId, triggerContext, behaviorType, createdAt}> (max 3), isFirstRun: boolean }` | no | unauthenticated |
| OP-02a | GET `/api/children` | none | `ChildSummary[]` | no | |
| OP-02b | POST `/api/children` | `ChildForm` minus childId | `ChildSummary` | no | validation, conflict (cap 5) |
| OP-02c | PATCH `/api/children/:id` | `ChildForm` | `ChildSummary` | no | validation, not_found |
| OP-02d | DELETE `/api/children/:id` | none | `{ ok: true }` | **Gate** | gate_required, not_found |
| OP-03 | GET `/api/children/:id/situations?cursor` | none | `{ header: ChildHeader, rows: SituationRow[] (10), pagination: Pagination }` | no | not_found |
| OP-04a | PUT `/api/children/:id/intake-draft` | `Omit<IntakeDraft,'optionalNote'>` partial | `{ ok: true }` | no | validation |
| OP-04b | GET `/api/children/:id/intake-draft` | none | draft or null | no | |
| OP-05 | POST `/api/children/:id/situations` | `IntakeDraft` (note may be present, never persisted) | `{ conversationId, state: 'guidance_ready' \| 'redirected' \| 'fallback_no_template', next: 'situation' \| 'support' }` | no | validation, age_out_of_scope, rate_limited |
| OP-06 | GET `/api/situations/:id` | none | `{ state, guidance: GuidanceCard \| null, support: SupportNote, story: StoryPrepStatus, afterStory: AfterStoryPrompt, checkIn: CheckInStatusLine, childFirstName }` | no | not_found |
| OP-07 | POST `/api/situations/:id/story/retry` | none | `StoryPrepStatus` | no | conflict (not failed) |
| OP-08a | POST `/api/situations/:id/playback/start` | none | `{ playbackId, captionsTrackUrl, durationSeconds \| null, endCardPrompt, triggerContext }` | no | conflict (story not ready) |
| OP-08b | POST `/api/situations/:id/playback/ended` | none | `{ state: 'story_watched', checkInDueAt }` | no | conflict |
| OP-09a | POST `/api/gate/challenges` | `{ type: 'arabic_number_word' \| 'press_and_hold_3s' }` | `ParentGateChallenge` (no answer) | no | gate_cooldown |
| OP-09b | POST `/api/gate/challenges/:id/verify` | `{ choiceIndex }` | `{ gateToken, expiresAt }` or `{ attemptsRemaining, cooldownSecondsRemaining }` | no | gate_cooldown |
| OP-09c | POST `/api/gate/challenges/:id/hold/start`, `/hold/complete` | none | `{ ok }` / `{ gateToken, expiresAt }` | no | validation (under 3 s) |
| OP-10a | POST `/api/situations/:id/check-in` | `CheckInAnswers` | `CheckInResult` | no | conflict (not due or closed) |
| OP-10b | POST `/api/situations/:id/check-in/dismiss` | none | `{ ok }` | no | |
| OP-10c | POST `/api/situations/:id/check-in/snooze` | none | `{ dueAt }` | no | |
| OP-11 | GET `/api/situations/:id/support` | none | `SupportCard` | no | not_found (not redirected/fallback) |
| OP-12a | GET `/api/settings` | none | `{ account: AccountSummary, reminders: ReminderSettings, children: ChildrenList, data: DataControls }` | no | |
| OP-12b | PATCH `/api/settings` | partial of account.preferredTheme and reminders | same as GET | no | validation |
| OP-13a | POST `/api/data/export` | none | JSON file download of the caller's data | no | |
| OP-13b | DELETE `/api/situations/:id` | none | `{ ok }` | **Gate** | |
| OP-13c | DELETE `/api/data` | `{ confirm: true }` | `{ ok }` | **Gate** | |
| OP-14 | GET `/api/cron/reminders` | secret header | `{ sent: number }` | n/a | unauthenticated |

## Behavior notes per operation
- **OP-05:** runs the pipeline in 04 in one transaction; the note is read, screened, then dropped from memory before persistence. Rate limit 10 submits per hour per parent.
- **OP-06 `guidance`:** null for redirected and fallback. `support` is visible only when `supportSuggestion` is true; its message id and resources are resolved server-side; resource list may be empty (ISS-005).
- **OP-09:** the choice list and the correct index are generated server-side; the client sees only the six words and the challenge id. 3 consecutive failures set a 60 s cooldown (`parent_gate_state`).
- **OP-10a:** supportSuggestion true when howItWent = harder; suggestedAction derived by lookup (easier → none, about_the_same → reopen_guidance, harder → reopen_guidance, did_not_try → reopen_guidance, with nextStep new_situation → start_new_intake).
- **OP-13a:** contains children, conversations (enums, snapshots, check-ins), settings; never the note (not stored).

## Data contracts that need a human decision
Check-in result messages: the lookup table (howItWent x context, 16 entries) is authored content, not code; it lives in the i18n module and is reviewed like the library.

## v2 additions
OP-20 (chat turn), OP-21 (compose story), OP-24 (config), OP-25 (household, v2.1), OP-26 (Mux webhook), OP-27 (worker, internal) and additive fields on OP-06 and OP-08a are specified in `v2-data-and-api.md`. All v2 operations sit behind flags and use the same error contract.
