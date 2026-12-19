# v2 — Requirements specification (Proposed)

Version 0.1 · Status: Draft · Sources: project-doc.md "v2", screens-manifest.json 3.0.0, types.ts, 02-requirements-specification.md
Priority: MH Must Have, SH Should Have, CH Could Have. Release tags: **v2.0** and **v2.1** as in the project doc. Evidence: all Proposed until the owner confirms the v2 decisions (ISS-021).
Principle for every item: **the AI may understand, select and assemble; it may never advise.**

## Chat intake (v2.0)
- FR-CHAT-01 (MH) A parent can start a situation from a chat (screen 03c) or from the five steps (03); both end in the same `IntakeDraft` and the same OP-05. AC: a situation created by chat is indistinguishable downstream except `intakeMode='chat'`.
- FR-CHAT-02 (MH) Every message is screened by deterministic rules before any model call. A hit returns `redirect` and makes no model call. AC: the call log for a flagged message shows zero provider calls.
- FR-CHAT-03 (MH) The extraction call returns only fixed option ids for the open slots; anything else is dropped by schema validation on the server. AC: a provider reply containing prose, an unknown id or an out-of-context behavior yields no state change.
- FR-CHAT-04 (MH) The safety question is always asked explicitly with option cards; "none" is never inferred from silence. AC: a conversation cannot reach confirm without an explicit safety answer.
- FR-CHAT-05 (MH) At most 6 assistant turns. Unsure, provider timeout (5 s), provider error, or turn limit leads to the five steps with the already-confirmed slots pre-filled.
- FR-CHAT-06 (MH) A confirm card lists the proposed options in plain words; "تعديل" opens the matching step. Submit only after the parent taps confirm.
- FR-CHAT-07 (MH) The message text is not stored, logged, echoed, or passed beyond the extraction call. AC: a search of the database, logs and responses for a test message finds nothing.
- FR-CHAT-08 (MH) The next assistant question is fixed copy chosen by the server from unfilled slots. No generated assistant text reaches the parent.
- FR-CHAT-09 (MH) Rate limit 30 chat turns per parent per day. FR-CHAT-10 (MH) Behind flag `chat_intake`, default off.
- FR-CHAT-11 (SH) A chat-origin redirect shows the support screen without creating a situation row (ISS-021 open point).

## Composed story (v2.0)
- FR-STORY2-01 (MH) After guidance_ready, the server builds a **story plan**: an ordered list of beats, each resolved to a released sentence id, with a background id and character pose id from the released kit. AC: the plan contains only ids; every id is released.
- FR-STORY2-02 (MH) No runtime image generation and no child name or likeness. AC: a scan of the plan, manifest and assets finds only kit asset ids.
- FR-STORY2-03 (SH) Optional character choice from at most 4; a default is chosen. Personalization is limited to this pick in v2.0.
- FR-STORY2-04 (MH) Narration comes from the audio clip cache keyed by sentence text and voice. A miss calls the configured TTS provider for a released sentence only, then stores the clip for reuse. AC: a second story with the same sentences makes zero TTS calls.
- FR-STORY2-05 (MH) Render at 1280x720, 25 fps, H.264 with AAC, fast-start, slow camera moves of at most 15% scale; deliver captions as a WebVTT file identical to the narration text; never burn captions in.
- FR-STORY2-06 (MH) QA gates before publishing: duration 120–240 s, size at most 40 MB, no black segment over 0.5 s, no silence over 4 s, loudness between -21 and -15 LUFS, captions equal narration, banned-phrase lint on all text. Any failure marks the attempt failed.
- FR-STORY2-07 (MH) Jobs run from a queue with retries (max 2 attempts per situation), per-stage idempotence, a 10-minute job timeout, and stage updates visible as `storyStage`.
- FR-STORY2-08 (MH) After two failed attempts, the situation gets the library or placeholder story and `storyKind='library'`. Guidance is never affected.
- FR-STORY2-09 (MH) At most one visible story per situation; one parent-triggered retry replaces it. No "generate another".
- FR-STORY2-10 (MH) Deleting a situation, child or account deletes its video asset in Mux, its audio file and its manifest.
- FR-STORY2-11 (SH) Rephrase tier (flag `model_rephrase`, default off): a model may rephrase a beat; the result must pass the validators in v2-ai-operations.md or the released sentence is used.
- FR-STORY2-12 (SH) Hold-for-review mode (flag `story_hold_review`): stories wait in `storyStage='review'` for a human decision in the console before `story_ready`. Intended for the pilot.
- FR-STORY2-13 (MH) Behind flag `composed_story`, default off; flag off means v1 behavior unchanged.

## Audio-only (v2.0)
- FR-AUDIO-01 (MH) The pipeline also outputs an audio file; the hand-over drawer offers audio-only when it exists. FR-AUDIO-02 (MH) Audio-only keeps playing with the screen locked, ends on the parent–child prompt, never continues, and exits through the Parent Gate. AC: no autoplay of a second story.

## Operator tools (v2.0, backend only)
- FR-OPS-01 (MH) A review console to move library entries, sentences, kit assets and audio clips through draft → in_review → released, with lint results, audio playback and a named reviewer. Release is impossible without lint passed and a reviewer.
- FR-OPS-02 (MH) Feature flags with a kill switch that takes effect for new requests within a minute.
- FR-OPS-03 (MH) Aggregate outcome counts by behavior and check-in answer. Cells with fewer than 10 situations are suppressed. No per-parent or per-child view.
- FR-OPS-04 (MH) An evaluation harness runs the labelled test set (v2-ai-operations.md) in CI; any safety miss fails the build.
- FR-OPS-05 (SH) A job dashboard (queued, running, failed with error codes, never content).
- FR-OPS-06 (MH) An audit log of every release, flag change and review decision with who and when.

## v2.1
- FR-CO-01 (MH) Invite the other parent by a single-use link with a code, valid 48 hours; accepting joins the child's household. FR-CO-02 (MH) Household members see the same situations; both can answer a check-in; only the owner can delete the child. FR-CO-03 (SH) Removing a member needs a gate token; wording is neutral («الوالد الآخر»); no parent gender is stored.
- FR-CARD-01 (MH) A one-page guidance card produced on the device; child's name off by default; no product claims.
- FR-DIAL-01 (CH) A second narration voice (dialect) if a licensed voice exists; the sentence text stays MSA.
- FR-BEH-01 (SH) More behaviors beyond the 13, one at a time, each with full library, sentence bank and clips.

## Non-functional
- NFR-V2-01 (MH, High) Chat turn p95 under 3 s; provider timeout 5 s then fallback.
- NFR-V2-02 (MH, High) A composed story is ready within 3 minutes p95 of the request at pilot volume.
- NFR-V2-03 (MH, Critical) Every v2 dependency can be down while every v1 flow keeps working. AC: with all v2 flags off or all providers unreachable, intake, guidance, library story, check-in work.
- NFR-V2-04 (MH, Critical) No parent text, child name, or story text in logs, crash reports or analytics.
- NFR-V2-05 (MH, High) Third-party spend is $0 at pilot volume; any paid service sits behind a hard monthly cap and a flag.
- NFR-V2-06 (MH, High) Chat is accessible: new assistant text is announced, text scales to 200%, tap targets 48 dp.

## Business rules
- BR-V2-01 No model output is shown to a parent or child except through a fixed-copy question, a confirm card built from option ids, or a released sentence.
- BR-V2-02 Output outside the allowed ids is dropped, never "repaired".
- BR-V2-03 The set of ids in a story plan is a subset of released sentences, kit assets and clips.
- BR-V2-04 Two composed attempts per situation; then library or placeholder.
- BR-V2-05 New flags default off; enabling needs an audit log entry.
- BR-V2-06 No child name, photo, voice or likeness in any generated asset.
- BR-V2-07 Outcome counts suppress cells under 10.
- BR-V2-08 Free-tier services that use submitted content to improve their products are excluded for any parent text.
