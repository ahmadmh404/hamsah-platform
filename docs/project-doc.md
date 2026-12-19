# Project doc: همسة (Hamsah) — behavioral stories for parents of 3–5 year olds

> **Reading note (2026-12-16):** the sections above describe the shipped v1. The **v2** section at the end extends them and says exactly which v1 rules it changes. Where v2 is silent, v1 stands.

## How to read this file

This file holds the product's decisions together with the reasoning behind each one.

The reasoning matters more than the decisions, because it covers forks I did not think of.

Read only the section you need, when you need it.

Never paste this file into a prompt.

## What it is

A parent describes a behavior problem in a guided form: child's age, the behavior, the situation it happens in, what they have tried.

The product returns a short personalized cartoon video, two to four minutes, built on known positive-parenting methods, with a guidance card for the parent.

The child watches it in a safe in-app player: no ads, no autoplay, no external suggestions.

A week later the parent is asked how it went.

## The problem

Parents of children aged three to five face recurring stubbornness: clinging to a toy, refusing to end an activity, refusing food.

Without a better alternative, many resort to threats, shouting, or physical punishment.

That can make the problem worse, or create new ones.

It is daily, repeated, and exhausting, and mishandling it can have lasting effects.

## Who it's for

One person: an Arabic-speaking mother or father whose child, aged three to five, shows stubbornness at least once a week, and who wants a non-violent way to handle it.

This parent can already describe the problem, decide, play a video, and interact with the child afterward.

What they lack is a quick, trustworthy, non-judgmental tool tailored to the exact situation.

This description is the test every feature gets measured against.

Example: a milestone tracker or a "behavior quality score" sounds useful, but this parent wants help with one situation, not a score — so the feature fails the test and stays out.

## Why this hasn't stuck before

Skip. No earlier attempt or competitor history is known; do not invent one.

## The rule everything rests on

**Real change happens in the parent–child interaction after the video, not in the video itself, and this product is an educational support tool, never a diagnosis or a treatment.**

If the parent does not use the guidance card and interact with the child, the product fails no matter how good the video is.

What the AI or any flexible part may and may not do: it may suggest scenarios and media within fixed templates.

It may not diagnose, claim a cure, or generate anything outside the safety rules.

The reason: a video that looks right but teaches something harmful is worse than no video, because the parent will trust it.

Pressure to break this will come from wanting to automate end-to-end without human review, and from marketing language like "scientifically proven."

## Scope

- One behavior family: stubbornness and refusal, in four everyday contexts (play, food, sleep, transitions and stopping), as a fixed list of 13 specific behaviors. Decided 2026-12-14; this replaces the earlier three-situation scope (see Decisions log).
- v1 release target: 2026-12-20, a working app end to end with the story shown as a placeholder asset until the story pipeline is ready.
- Children aged three to five.
- Simplified Modern Standard Arabic.
- A guided intake form from the parent, not free text only.
- A short video: consistent static characters, voiceover, simple motion.
- A parent guidance card with every video.
- A safe in-app player: no ads, no autoplay, no external suggestions.
- A follow-up survey one week after viewing.

## Out of scope, and why

Each of these is something a model — or you at 2 a.m. — will propose, because each sounds like an improvement.

Every item has a reason.

- Children under three: the pedagogy and the form are built for three to five; younger ages need different methods.
- Behaviors outside the fixed list of 13 (bedwetting, fear, and anything not listed): deferred, not designed around. Hitting and screaming by the child appear in the list only as everyday play behaviors; severe or injurious violence is a safety redirect, never guidance.
- Multiple dialects: simplified MSA first; adding dialects fragments the content and the review.
- Publishing to YouTube: ads, suggestions, and children's-content policies break the safe-player premise.
- Fully generated animation: static images with voiceover is the cheapest, fastest way to test the hypothesis; animation cost would kill the pilot before it learns anything.
- Diagnosis or therapeutic claims: the product is not a replacement for a specialist, and claiming otherwise is unsafe and likely regulated.
- "Scientifically proven" marketing: no study exists yet; say "built on known parenting methods" until one does.

## How it works

No folder names here; the structure is yours to choose. These are constraints on behavior.

**The intake is guided, not free text.** It collects child's age, name (optional), behavior, situation, and what the parents tried.

Reason: free text makes safe screening and templated scenarios unreliable.

**Safety screening comes before guidance and story.** Signs of something more serious (self-harm, severe violence, developmental regression) mean: advise the parent to see a specialist, and show no guidance and no story.

Reason: generating content for a situation outside the product's scope is unsafe.

**The pedagogical method is chosen from a fixed library** (advance warning before transitions, naming emotions, two acceptable choices instead of a direct order, positive reinforcement, social stories, fixed routines).

Reason: an open-ended method lets the model drift into threats or shame.

**Guidance and story scripts come from a pre-authored library, in simplified Arabic for ages three to five.** Each entry is written once for a context, behavior and age, with the child's gender handled by grammatical agreement. No language model writes anything a parent or child sees at runtime in v1. Authors may use a model to draft entries offline; nothing ships unreviewed.

Reason: a fixed, reviewed library makes harmful or off-tone content impossible at runtime instead of unlikely, and it is the only approach that fits a six-day build.

**Library review: automatic rules first (no fear, no punishment, no shaming, banned phrases), then human review before an entry is marked released.** An entry that is not released cannot be served. Review is recorded per entry and version.

Reason: automatic rules catch the obvious; humans catch tone. If an entry passes the rules but feels wrong, the design is wrong, not the entry.

**The story uses consistent static characters with voiceover and simple motion, assembled from approved scripts.** In v1 the story slot may hold a placeholder asset; guidance never waits for it.

Reason: it is the lowest-cost option for phase one, which exists to learn, not to impress.

**Every story ships with a parent card:** the target behavior and why it happens at this age, three alternative sentences to use instead of threats, what to do before and after watching, how to reinforce good behavior, and signs that call for a specialist. The card is readable before, and without, the story.

Reason: the change happens in the parent's follow-up, so the card is the product's load-bearing part, not an extra.

**Delivery and follow-up:** the situation goes into the child's private shelf; a week after the story is watched (or a week after creation if it never was) the parent is asked what happened.

Reason: without measuring, the core hypothesis cannot be tested.

**If a video alone is expected to change behavior, the design is wrong.** The player, the card, and the follow-up exist because behavior change happens in the interaction.

## The interface

The tool is calm and plain; it is watched in short stretches, so clarity earns more than color or motion.

What is derived from the parent's description earns a place; what is decided by taste stays fixed and consistent.

Pick sensible values, keep them consistent, do not ask the parent about each one.

## Where this is likely to go wrong

- The video alone does not change behavior. High likelihood, high impact. Mitigated by tying every video to the parent card and measuring before building anything automated.
- Generated video quality is not accepted by families. Start with simple static images and test acceptance early.
- Generation costs more than expected. Estimate the cost per video in the manual test.
- The model produces inappropriate or inaccurate content. Mitigated by strict templates, automatic rules, and human review. The failure here is silent — harmful content can look fine — so reporting it loudly beats a tidy interface; make it impossible, not unlikely.
- Parent anxiety about screen time. Short videos, optional timer, watching together.
- Parents do not engage after the video. Simple reminders and a short, easy-to-use card.
- Content volume grows with the wider scope: 13 behaviors across three ages is the real bottleneck for 2026-12-20, not code. Entries without a human review stay unreleased and the parent sees the fallback screen.
- Least settled: which image and voice tools to use for the pilot, who writes and reviews the library, and whether an early-childhood specialist will review the content. Labelled unsettled on purpose; do not paper it over.

## What has to be true before this ships

Not "it looks right". Each check is something a person can run by hand:

- The safety screening routes a concerning description to a specialist and generates no video.
- Every library entry passes the no-fear, no-punishment, no-shaming and banned-phrase rules, and has a recorded human review before it is released.
- The video plays in the safe player with no ads and no external suggestions.
- Every video is delivered with a parent card.
- The follow-up survey reaches the parent one week after viewing.
- Types, lint, and the build pass from a terminal.

## Decisions log

- 2026-12-14: Product name is همسة (Hamsah). Earlier names (meaw-tube, بيت الحكاية, همشة) are retired.
- 2026-12-14: Scope is four contexts and 13 behaviors, not the three situations first written. Reason given by the owner: the manifest already designs for it. Cost: roughly four times the content to write and review.
- 2026-12-14: Content is a pre-authored, human-reviewed library; no language model at runtime in v1.
- 2026-12-14: 2026-12-20 target is a working app with the story stubbed.

---

# v2 — AI-assisted intake and composed stories (Proposed, 2026-12-16)

Status: Proposed. Nothing here is Accepted until the owner confirms the decisions listed at the end. Detailed specs: `docs/backend/v2-*.md`.

## What v2 is

Three changes and a few small additions. (1) The parent can describe the situation in a short chat instead of five option screens; a model turns their words into the same fixed options and the parent confirms them. (2) The story becomes personalized to the situation: an automated pipeline composes a scenario from reviewed parts, draws it from a fixed character and background kit, voices it, and renders a short video. (3) The operator tools that make (1) and (2) trustworthy: a review console and an evaluation set. Small additions: an audio-only story mode, sharing a situation with the other parent, and a one-page guidance card the parent can print or send.

## The rule everything rests on: the v2 amendment

**The AI may understand, select and assemble. It may never advise.**

It may map a parent's words to the fixed options, which the parent then confirms. It may choose and fill reviewed templates. Optionally, it may rephrase story beats inside validators. It may not write or change the guidance card, answer open questions, give parenting advice, diagnose, or produce images of people. The guidance card stays a reviewed library entry exactly as in v1.

Reason: the parent will trust whatever the app says, and the failure is silent: harmful content can look fine. The v1 answer was to make it impossible by having no model at runtime. v2 gives that up in two narrow places, so each place gets a validator that can be tested and a fallback that is the v1 behavior.

Pressure to break this will come from "let them ask the AI coach anything", from "generate a new story every time", from putting the child's name, photo or voice into the story, and from the free tier of a model provider that is cheap precisely because it learns from what you send.

## v1 rules that change, and why

- **"Free text is never fed to a model" (v1: the note).** Changes to: the raw message is screened by deterministic rules first, then sent only to an extraction call whose output can only be fixed option ids, then discarded. It never reaches guidance or story generation, is never stored, logged or echoed back. Reason: the chat needs free text; the damage is bounded by making the output a closed set and the input short-lived.
- **"No language model at runtime."** Changes to: a model may run in two places only: option extraction (v2.0) and story-beat rephrasing (behind a flag, after the evaluation gate). Reason above.
- **"Every entry has a human review before release."** Stays for guidance, sentence templates, character and background kit, and audio clips. For an individual composed story, review depends on the tier chosen (see decisions): template-only needs none, because nothing new is written.
- **"Fully generated animation is out of scope."** Stays out: v2 composes static scenes with slow camera moves from a fixed kit. No runtime image generation.
- **One story visible at a time.** Stays. A situation has one composed story, plus one retry that replaces it. No story feed, no unlimited regeneration. Reason: unlimited generation is a video feed by another name.

## v2 scope

**v2.0:** chat-style intake with confirm card and fallback to the five steps; composed story pipeline with the fixed kit; audio-only mode; operator review console, evaluation set and outcome counts (aggregate only).
**v2.1:** the other parent can see a shared situation; one-page guidance card to print or send; more behaviors; a dialect narration option if a licensed voice exists.

## Out of scope for v2, and why

- Open-ended AI coach chat: it is the pressure the amendment exists to resist; advice from a model cannot be reviewed.
- Runtime image generation of scenes or characters: consistency and safety cannot be guaranteed; the kit is cheaper and checkable.
- Any image or likeness of the child, the child's real name in a story, or cloning a parent's voice: children's data, consent and biometric risk; a fixed character is enough.
- Sending raw parent text to any provider that uses content to improve its products: free tiers of some providers do; privacy outranks cost.
- Unlimited or scheduled story generation, streaks, rewards, social features: anti-tube.
- Parent-uploaded video or audio: moderation cost and risk.
- Ages outside 3 to 5, diagnosis or assessment, a "progress score": unchanged from v1.

## Where v2 is likely to go wrong

- A model misreads the parent and the confirm card is tapped without reading. Mitigated by a short confirm card in plain words, option ids only, and a deterministic safety screen that does not depend on the model.
- The safety screen misses a dialect phrase. High impact. Mitigated by a labelled test set in MSA and the main dialects where a single miss blocks release, plus the fallback to the five steps.
- Composed stories feel repetitive or robotic. Accept for v2.0; the kit and sentence bank grow with content, not code.
- The content volume that was the v1 bottleneck grows: sentence bank, kit art, voiced clips. Mitigated by building around reuse: pre-rendered voice clips for every reviewed sentence.
- Free-tier services change or disappear. Mitigated by keeping each stage behind a small interface and by caching.
- Cost of "free" is hidden in privacy. See the provider rule above.
- Least settled: whether to let a model rephrase story beats at all, which Arabic voice is both licensed and good, and who reviews the sentence bank.

## What has to be true before v2 ships

Each check is something a person can run by hand:

- A concerning chat message (MSA and dialect examples) routes to the support screen, with no model call made for the story and nothing stored.
- Every chat ends in a confirm card that matches what the parent said, or in the five steps; a stopped provider never blocks intake.
- A composed story uses only kit assets and released sentences; its captions equal its narration; its length is between two and four minutes; it passes the loudness, silence and black-frame checks.
- A story failure still leaves the guidance card readable and a library or placeholder story playable.
- Audio-only plays with the screen off and ends on the parent prompt, never auto-continuing.
- The evaluation set runs in CI and blocks a release on any safety miss.
- No parent text, child name or story text appears in logs or crash reports.

## v2 decisions needed from the owner (all Proposed)

1. Story tier at launch: template-only; model rephrase with validators and sampled audit; or every story held for human review during a pilot. Recommended: template-only, then rephrase after the evaluation set proves it.
2. Chat is script-led (fixed questions, model parses answers), not model-led. Recommended.
3. No child name in any story; personalization limited to a fixed character pick. Recommended.
4. Model provider must contractually not train on content; free tiers that do are excluded for any parent text. Recommended.
5. v2.0 versus v2.1 split as above.

## Decisions log (v2)

- 2026-12-16: v2 proposed with the amendment above. Awaiting owner confirmation of the five decisions.
