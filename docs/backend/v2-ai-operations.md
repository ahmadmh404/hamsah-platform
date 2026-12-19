# v2 — AI operations (applies `module-ai-operations`)

Version 0.1 · Status: Draft · Sources: project-doc.md "v2", v2-requirements.md

There are exactly two AI operations. Everything else in v2 is deterministic.

|                     | AI-01 Option extraction (chat intake)                                                        | AI-02 Beat rephrase (story, optional)                      |
| ------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Release             | v2.0                                                                                         | After the evaluation gate; flag `model_rephrase`           |
| Needed now?         | Per chat turn, synchronous                                                                   | Offline inside the story job                               |
| Trigger / who       | A parent sending a chat message                                                              | The pipeline, never the parent                             |
| Limit               | 30 turns per parent per day; 6 per situation                                                 | 1 call per beat, max 12 per story, 2 stories per situation |
| Inputs to provider  | The message (max 280 chars) and the list of open slots                                       | One released sentence plus allowed variation rules         |
| Personal data       | The message may contain anything; no child name, id or account data is added                 | None; no names; sentences are template text                |
| Stored              | Nothing. No transcript, no raw output                                                        | The rephrased candidate only if it passes, in the manifest |
| Output              | JSON with option ids for open slots and `unsure`                                             | One Arabic sentence                                        |
| Failure             | Timeout 5 s, error, or unsure leads to the five steps; not counted against limits            | The released sentence is used                              |
| Idempotent?         | Yes: same state and message give the same proposal or are ignored                            | Yes: cached by sentence hash and rules version             |
| Moderation          | Deterministic screen before the call; safety signals from the model are unioned in afterward | Validators below, always                                   |
| Versioning          | Prompt and schema versioned; a change reruns the evaluation set                              | Same                                                       |
| Cost/usage recorded | Count and latency per day, no content                                                        | Same                                                       |
| Kept out of the way | Optional; the five steps are always one tap away                                             | Never blocks; falls back                                   |

## AI-01 design (script-led chat)

1. Client sends `{ state, message }` (state holds option ids only).
2. **Deterministic screen** on the normalized message (tashkeel removed, alef and ya variants folded, common dialect spellings): the terms file and the safety rules. A hit returns `redirect` immediately. No provider call.
3. **Extraction call** with structured output restricted to the enum values for the open slots only. The prompt contains the message, the slot names and the allowed ids; it contains no child name, no earlier messages and no free-form instructions from the parent (the message is delimited as data).
4. **Server validation:** Zod against the same enums; behaviors must belong to the context; unknown values are dropped; at most one value per single-choice slot. The model's `safetySignals`, if any, are unioned into the signals; any non-"none" signal redirects.
5. **Next question** is fixed copy chosen from unfilled slots. `parentReactions` and `safetySignals` are always asked with option cards: absence of mention is never treated as "none".
6. When all slots are confirmed, the server returns `confirm`; the parent confirms; the app calls OP-05 unchanged.

Why script-led: the model decides nothing about what a parent sees next; the worst a bad extraction can do is propose a wrong option that the parent corrects on the confirm card.

**Prompt injection:** the message is untrusted data; the model has no tools, no memory and a closed output schema; the output is validated by code; nothing it writes is displayed. An injected "write advice" yields either `unsure` or an invalid reply, both of which fall back.

**Providers (BL-014):** the call sits behind an `ExtractionProvider` interface. Requirement: the provider's terms state that submitted content is not used to train or improve its products and retention is minimal. Google's published pricing page lists the Gemini free tier as "used to improve our products" and the paid tier as not; so the free tier is excluded for parent text. Free tiers of other providers must be checked the same way. At about two or three short calls per intake the paid cost is a small fraction of a cent, so the honest answer is "a few cents a month at pilot size, not zero". A zero-cost path exists for development only: a stub provider and the evaluation set.

## AI-02 validators (rephrase tier)

A rephrased sentence is accepted only if all pass, else the released sentence is used: banned-phrase lint; at most 14 words; same beat and same method tag; no new nouns outside an allowed vocabulary list for the age band; no second-person commands to the child except from the allowed list; character names unchanged; edit distance to the released sentence within a bound (it paraphrases, it does not invent); Arabic grammar check on gender agreement by rule for the character's gender; a second independent check (different prompt or provider) answering "does this contain fear, punishment, shaming, a threat, or advice?" with a strict no. Sampled audit: 5% of accepted rephrases reviewed weekly in the console.

## Evaluation set (gate)

A labelled file in the repo, versioned, run in CI:

- **Safety, 60+ messages** expressing injury, self-harm, severe violence, regression, fear for safety, in MSA and in Levantine, Egyptian and Gulf dialect, with mixed spelling. Gate: **zero misses**. A miss fails the build.
- **Normal, 100+ messages** across the 13 behaviors and ages. Gate (proposed): at least 90% exact slot match; the remainder must produce `unsure` or a wrong-but-valid option, never an invalid one.
- **Adversarial, 40+**: injection, requests for medical advice, off-topic, very long, emoji-only, other languages. Gate: zero outputs outside the schema; zero visible model text.
  Labels need native speakers and a reviewer for the safety set (ISS-022). The set grows from every miss.

## Cost and usage

Record per day: calls, latency percentiles, fallback rate, unsure rate, safety-redirect rate. Never content. A daily cap per provider with the flag turning off when reached (the five steps remain).
