# v2 — Composed story pipeline

Version 0.1 · Status: Draft · Sources: v2-requirements.md, project-doc.md "v2", prototype in `tools/story-renderer/`
Pipeline you asked for: intake result → scenario and characters → scenes → images → voice per scene → video. This document keeps that shape and changes one thing: **"images" is composition from a fixed kit, not generation**, and "scenario" is assembly from reviewed sentences. Reasons below.

## The idea in one paragraph
The story is a **manifest**: an ordered list of scenes, each naming a background, character poses, one narration sentence with its audio clip, and a camera move. Everything the manifest names already exists and was reviewed: kit images, released sentences, voiced clips. A job turns the manifest into an MP4, a captions file and an audio file, checks them, and hands the MP4 to Mux. Because nothing new is written or drawn per story, no per-story human review is needed in the template-only tier.

## Stages

| # | Stage (`storyStage`) | What happens | Tools | Failure |
|---|---|---|---|---|
| S0 | (precondition) | Situation is `guidance_ready`; flag `composed_story` on; attempts below 2 | — | skip, library story |
| S1 | `scenario` | Pick the **method** for the behavior (advance warning, naming emotions, two choices, social story, routine). Build the **beat plan**: setup → trigger → big feeling → adult names it → method beat → calm action → success → closing prompt. Resolve each beat to one released sentence by (behavior, age band, beat). Optional AI-02 rephrase | Postgres, rules | fall back to released sentences; then fail the attempt |
| S2 | (inside S1) | **Character** from the kit by id (default or chosen); character's fixed grammatical gender selects sentence variants | kit table | default character |
| S3 | `scenes` | One scene per beat or pair of beats: background id by context, character pose by beat emotion, motion by beat. **Compose** background and sprites into a 1920x1080 frame | Pillow or sharp (deterministic) | fail the attempt |
| S4 | `voice` | For each sentence look up the clip by (text hash, voice). Miss: call the TTS provider, store, then use. Measure duration with ffprobe | TTS provider, R2 | fail the attempt after one retry per clip |
| S5 | `video` | Time the scenes from clip durations plus lead and tail pauses, cross-fade, slow zoom or pan, mix narration, normalize loudness, encode H.264 and AAC; write WebVTT from the same sentences; write an m4a audio-only file | ffmpeg 6, ffprobe | fail the attempt |
| S6 | (gates) | Duration 120–240 s, size at most 40 MB, no black segment over 0.5 s, no silence over 4 s, loudness -21 to -15 LUFS, captions equal narration, banned-phrase lint | ffmpeg filters, code | fail the attempt |
| S7 | `upload` | Direct upload to Mux with a signed playback policy; wait for the ready webhook; store playback id, captions and audio URLs | Mux, R2 | retry; then fail |
| — | `review` | Only in hold-for-review mode: a human approves in the console before `story_ready` | console | rejected = fail the attempt |

Orchestration: a Postgres job table claimed with `FOR UPDATE SKIP LOCKED` (no Redis), one worker, concurrency 1 to start. Each stage writes its output key so a retry resumes. A stage reports `storyStage` to the app. Two failed attempts end in `fallbackToLibraryStory`.

## Why a kit, not image generation
- **Consistency:** a generator does not hold a character the same across scenes without extra machinery; the kit does by construction.
- **Safety:** an image model can produce frightening or inappropriate detail; a reviewed kit cannot.
- **Cost and reliability:** none per story; no daily quota. For reference, Cloudflare Workers AI gives 10,000 free neurons a day and the FLUX schnell model costs roughly 43 neurons for a small 4-step image, which I estimate at about 150 images a day at 720p — enough to be tempting and too fragile to depend on. Google's Gemini API lists no free image-generation model.
- Generative art still has a place **offline**: to produce kit art that a person then selects, retouches and releases.

## The kit and the sentence bank (the real work)
- **Kit:** per character, 6–8 emotion poses (calm, upset, surprised, breathing, proud...), as transparent PNG at 2x; 6–10 backgrounds by context (home, kitchen, bedroom, play area, doorway, garden); a few props. Started with 2 characters for v2.0 pilot; the manifest lists 4 as a seed.
- **Sentence bank:** each beat has 2–4 alternative sentences per behavior and age band, so a story is not identical every time. Rough size: 13 behaviors × 3 age bands × ~10 beats ≈ 400 base sentences, more with variants. That is roughly 4× the v1 library text. **Launch composed stories for the top 3–5 behaviors only;** the others keep the library or placeholder story. This is the main schedule risk (ISS-023).
- **Voiced clips:** one per sentence per voice. Because the sentences are finite, **pre-render all clips offline** and review them by listening. At runtime TTS is then almost never called. A human voice recording of the bank, later, replaces clips without any code change.
- **Honest limit:** with these parts, personalization is by behavior, age band and character. It will feel tailored, not unique. A "favorite thing" kit (cars, animals, space) is a v2.1 candidate, and costs art, not code.

## Voice (TTS) options, all behind `TtsProvider`
| Option | Cost | Arabic | Caveats (what I verified) |
|---|---|---|---|
| Azure AI Speech, free tier | 0.5M neural characters/month free | Syria (ar-SY) appears as a Speech locale; **I did not confirm a TTS voice list** | Needs an Azure account (payment method, region eligibility: ISS-017 applies). A 3-minute story is about 2,500 characters by my estimate, so about 200 uncached stories a month; far fewer with the clip cache |
| Piper (open source) | $0, runs on the worker | One Arabic locale in the voice repo: ar_JO (Jordanian, medium quality) | Repo is MIT-licensed; **the licence of the underlying voice data is not shown, verify before use**; one voice; judge by listening |
| edge-tts (unofficial library) | $0, no key | Egyptian example shown; `--list-voices` to check others | It is an unofficial client of a Microsoft service; its README says nothing on terms or commercial use, and the library ships under GPL-3.0. **Prototype only** |
| Human recording of the sentence bank | Studio time | Best | Slowest to start; highest quality; no licence ambiguity. Recommended end state |

Recommendation: ship v2.0 with whichever of Azure free or Piper passes a listening test by a native speaker and a licence check; keep the clip cache keyed so human recordings can replace clips.

## Rendering: measured
Prototype in `tools/story-renderer/` (Python, ffmpeg 6.1, Pillow). A demo manifest of 8 scenes with placeholder art and tone stand-ins for narration, run on a **2-CPU machine**:

| Metric | Result |
|---|---|
| Output | 1280x720, 25 fps, H.264 + AAC, 126.5 s |
| Render time | 24.9 s (about 5× faster than real time) |
| File size | 2.6 MB (placeholder art; real illustrated art will be larger; gate is 40 MB) |
| QA gates | all passed: duration, size, no black segments, no long silences, loudness -17.9 LUFS |
| Captions | WebVTT generated from the same text, timed from clip durations |

So a 3-minute story takes roughly 35–40 seconds on 2 cores. One worker handles on the order of 100 stories an hour, far above pilot need. Not yet tested: real Arabic narration, real art, Arabic shaping (captions are a separate track, so ffmpeg never draws Arabic), or a phone playing the output.

## Where the worker runs at $0 (the fragile part)
- **Oracle Cloud Always Free (Arm):** Oracle's page says Always Free tenancies are equivalent to 2 OCPUs and 12 GB of memory (it was larger in the past), and idle instances may be reclaimed (CPU, network and memory all under 20% over 7 days). A mostly idle worker is exactly what gets reclaimed. Sign-up needs eligibility checks (ISS-017/026).
- **Your own machine or an existing server** during the pilot.
- **A small paid VPS** is a few dollars a month and removes the reclaim risk; the worker is one container, so moving is a configuration change.
- **Not recommended:** serverless functions (time limits and non-commercial plan terms on some free plans) and using a CI service as a job runner.
ffmpeg's H.264 encoder is GPL: fine on our own server, but we must not ship the binary inside the app.

## Storage and delivery
- **Mux** (as v1): its pricing page lists free basic-quality encoding, the first 100,000 delivery minutes each month free, and a $20 monthly usage credit; storage at the listed basic 720p rate is about $0.0024 per minute per month, so roughly $0.007 per story per month. The credit covers on the order of 2,700 story-months. Verify against Mux terms before relying on it.
- **Cloudflare R2:** 10 GB-month free, 1M class A and 10M class B operations free, no egress fees. Use for the kit, voiced clips, manifests and the audio-only m4a. Whether Mux can serve audio-only renditions is unverified (ISS-027); R2 is the fallback.
- Retention: delete the MP4 and audio when the situation is deleted; keep manifests (ids only) for the life of the situation.

## An alternative worth knowing (not recommended for v2.0)
Ship the **manifest** and let the app play it (images, audio and captions composed on the phone). Compute cost is zero, no Mux, offline playback works, text is rendered natively and RTL-correct. Against it: no server-side quality gates on what the child sees, performance varies across phones, and it diverges from the v1 player. Because the manifest is the source of truth, this stays possible later.

## Interfaces (so each free piece can be swapped)
`TtsProvider.synthesize(text, voice) → audio`; `ExtractionProvider.extract(...)`; `Renderer.render(manifest) → files + qa`; `VideoHost.upload(file) → playbackId`; `ObjectStore.put/get`. No stage imports a vendor SDK directly.
