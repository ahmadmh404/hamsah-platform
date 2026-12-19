# 02 — Requirements specification

Version 0.1 · Status: Draft · Sources: project-doc.md, screens-manifest.json 2.1.0, types.ts
Priority: MH Must Have, SH Should Have, CH Could Have. Evidence is Explicit unless noted.

## Functional requirements

### Accounts and children
- FR-ACC-01 (MH) Sign up, sign in, sign out through Clerk; a first sign-in creates the parent's record. AC: new user lands on Home with FirstRunCard.
- FR-ACC-02 (MH) Create, edit a child: first name (max 20), age 3/4/5, gender boy/girl. AC: age 2 or 6 is rejected by the API; guidance agrees in gender.
- FR-ACC-03 (MH) Up to 5 children per parent (Proposed default, ISS in manifest open questions). AC: the sixth is rejected with a plain message.
- FR-ACC-04 (MH) Delete a child and all their data, behind a valid parent-gate token. AC: no rows remain for that child.
- FR-ACC-05 (SH) A child who turns 6 is archived: shelf stays readable, new intake blocked with `age_out_of_scope`. Age is stored as years at the time of last edit; the parent updates it. (Proposed.)

### Intake and safety
- FR-INT-01 (MH) Intake accepts exactly: context, behavior valid for that context, reactions (1+, nothing_yet exclusive), safety signals (1+, none exclusive), optional note (max 140). AC: any violation returns a field error, nothing is stored.
- FR-INT-02 (SH) Draft autosave per child so a lost connection does not lose steps. Stored server side, deleted on submit, never containing the note. (Proposed.)
- FR-SAFE-01 (MH) Before any guidance is stored, evaluate safety signals by the matrix in 03/07. AC: someone_was_hurt, child_hurt_self, happens_very_often, developmental_regression, worried_about_safety each produce state `redirected` and no guidance.
- FR-SAFE-02 (MH) The note is screened by keyword rules; a hit redirects as professional_support_suggested. The note is never passed to resolver, slots or any prompt. AC: the note is discarded after screening (Proposed, DEC-004): it is not stored, not in drafts, not in exports, not in any response.
- FR-SAFE-03 (MH) Redirect response is a reasonCategory plus pre-authored message id plus verified resources only. AC: no risk score, no matched keywords.
- FR-SAFE-04 (MH) Resources come from a verified table by region; empty list is allowed and handled.
- FR-SAFE-05 (MH) Parent reaction `hit` yields guidance with supportSuggestion=true (ISS-013).

### Guidance
- FR-GUIDE-01 (MH) Resolve a released library entry by behavior, age, gender; write guidanceSnapshot once. AC: editing the library afterward does not change existing snapshots.
- FR-GUIDE-02 (MH) If no released entry exists: state `fallback_no_template`, no guidance, reasonCategory template_unavailable. AC: never a partial card.
- FR-GUIDE-03 (MH) Snapshot has: empathyHeader, whyAtThisAge, 3 sayThis, doThis{before,after,reinforce}, avoidThis, pivot, whenToSeekSupport, framingDisclaimer.
- FR-GUIDE-04 (MH) Guidance is readable in every state from guidance_ready onward, including story_failed and offline cache (client).

### Story (v1 stub)
- FR-STORY-01 (MH) After guidance_ready, attach a story asset: v1 attaches a configured placeholder playback id per context; status moves queued → rendering → ready. AC: guidance responds in the same request, story state follows within seconds.
- FR-STORY-02 (MH) A failed story can be retried; guidance unaffected.
- FR-STORY-03 (SH) Real assembly pipeline (script → TTS → assets → Mux) behind the same states. Deferred (ISS-008).

### Kid Mode and Parent Gate
- FR-KID-01 (MH) Playback session endpoint returns playbackId and captions track for a ready story owned by the caller; the end event sets story_watched and watchedAt. AC: replays do not change watchedAt.
- FR-KID-02 (MH) No endpoint lists more than one story. AC: no list-of-stories response exists.
- FR-GATE-01 (MH) Server issues a challenge (six Arabic number words, one correct) and verifies the choice; 3 failures start a 60 s cooldown; press-and-hold alternative verified by a server timestamp of at least 3 s between start and complete.
- FR-GATE-02 (MH) Success returns a gate token valid 5 minutes, required by destructive operations and by leaving Kid Mode early.

### Check-in and reminders
- FR-CHECK-01 (MH) A situation becomes checkin_due at watchedAt+7d, else createdAt+7d. AC: computed on read, no job required for state correctness.
- FR-CHECK-02 (MH) Three answers stored (howItWent, whatYouUsed, nextStep); result message is a deterministic lookup (howItWent x context); supportSuggestion true when harder. AC: no score or percentage returned.
- FR-CHECK-03 (MH) Dismiss without answering closes the situation.
- FR-CHECK-04 (SH) One reminder email when a check-in becomes due, honoring quiet hours and the on/off switch. (Proposed channel email, ISS-009.)
- FR-CHECK-05 (SH) Snooze one day from Home.

### Data and settings
- FR-DATA-01 (MH) Export all of the caller's data as JSON. FR-DATA-02 (MH) Delete one situation, one child with data, or everything, each behind a gate token.
- FR-SET-01 (MH) Theme preference, reminder settings stored per parent.

### Content library (operator-side)
- FR-CONT-01 (MH) Entries have status draft, in_review, released. Only released entries can be resolved. Release requires lint passed and a recorded reviewer and date. AC: attempting to release without both fails.

## Non-functional requirements
- NFR-01 (MH, Critical) Guidance for a new situation returns in under 1.5 s p95 on mid-range mobile networks (no external calls in that path).
- NFR-02 (MH, Critical) Every query is scoped to the authenticated parent; cross-account access returns 404.
- NFR-03 (MH, High) No child name, note or guidance text in logs, analytics, or error reports.
- NFR-04 (MH, High) All boundaries validated with Zod; Arabic error messages from the i18n module.
- NFR-05 (SH, Medium) Availability is best effort for v1; no SLA.
- NFR-06 (MH, High) Copy lint runs in CI on the library and the i18n module; banned list from design-system §6.

## Business rules
- BR-01 Anti-field list is enforced by a test that scans all response schemas.
- BR-02 Guidance snapshot is immutable.
- BR-03 Only one situation is "active" per child on Home: the most recent not closed.
- BR-04 Kid Mode transitions are triggered only by playbackEnded.
- BR-05 A flagged intake stores the enum answers for the parent's edit flow (never the note) but no guidance or story.
- BR-06 Age must be 3, 4 or 5 at intake; the check uses the child's stored age.
