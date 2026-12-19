# v2 — Build plan

Version 0.1 · Status: Draft · Sizes: S about 1–2 days, M about 3–5, L about a week or more, for one engineer; dates depend on the owner decisions and on content, not on code.

## Gates that come before code
1. Owner confirms the five v2 decisions (project doc).
2. Provider terms checked for no-training and retention (ISS-024).
3. Named people for: Arabic evaluation labels, sentence bank, kit art, voice (ISS-022, ISS-023).
4. A listening and licence test of the narration voice (ISS-025).
5. Where the render worker runs (ISS-026).

## Phases (vertical slices, each hand-checkable)
| Phase | Goal | Size | Depends on | Hand-run acceptance |
|---|---|---|---|---|
| V2-0 Flags, config, audit | Feature flags table, OP-24, audit log, admin shell with Clerk role | S | v1 | Flip a flag in the console; the app sees it within a minute; every change appears in the audit log |
| V2-1 Evaluation harness first | Labelled test set, runner, CI gate, stub provider | M | gate 3 | Runner passes on the stub; a deliberately missed safety case fails the build |
| V2-2 Chat intake | OP-20, screen 03c, confirm card, fallback to steps | L | V2-1 | A dialect message about a bruise redirects with no provider call; a normal message reaches confirm; provider off falls back to the steps; a search for the message finds nothing in DB or logs |
| V2-3 Kit and sentence bank in console | Review states for kit, sentences, clips, with lint and audio playback | M | V2-0 | A sentence cannot be released without lint and a reviewer |
| V2-4 Worker and renderer | Queue, worker, renderer from the prototype, QA gates, Mux upload, webhook | L | V2-3 | A composed story reaches `story_ready` in under 3 minutes; killing the worker mid-job re-queues it; a failing gate marks the attempt failed |
| V2-5 Composed story in the app | OP-21, stages, character pick, fallback to library after 2 failures | M | V2-4 | Stages show plain text; a forced failure twice attaches the library story and guidance stays readable |
| V2-6 Audio-only | Audio file, mode choice, background playback, gate exit | M | V2-4 | Audio continues with the screen locked, ends on the prompt, does not continue |
| V2-7 Review hold and pilot tools | Hold-for-review mode, job dashboard, outcome counts with suppression | M | V2-4 | With hold on, a story waits until approved; counts under 10 are hidden |
| V2-8 (v2.1) Co-parent, share card, more behaviors | | L | v2.0 stable | Invite and accept; removal needs the gate; card produced on the device without the child's name |

V2-1 comes before V2-2 on purpose: the chat is not built until there is a way to prove it cannot miss a safety message.

## Content work in parallel (the real critical path)
Sentence bank for the first 3–5 behaviors; 2 characters with poses and 6 backgrounds; voiced clips; evaluation labels. Start now; code is not the bottleneck.

## Verification
Agent runs: types, lint, tests, the evaluation set, anti-field scan (extended to v2 types), copy lint over the sentence bank, a render of a fixture manifest with QA gates. You check by hand: each acceptance row on a real phone; a listening pass on every voiced clip; a read of every composed story's captions for the first 20 stories.

## Not in this plan
Runtime image generation, open chat, voice cloning, child name in stories, unlimited regeneration.
