# Content library specification (critical path, ISS-004)

Version 0.1 · Status: Draft

## Unit of authoring

One **entry per behavior** (13 entries), with variants inside for age (3, 4, 5) and gender (boy, girl) only where the Arabic or the child's development needs it. Recommended over 78 separate entries; the owner confirms.

## Entry shape (`seed/content/<behavior>.json`)

```
{
  "behavior": "refuse_share", "context": "play", "version": 1,
  "body": {
    "empathyHeader": "string",
    "whyAtThisAge": { "3": "string", "4": "string", "5": "string" },
    "sayThis": { "boy": ["s1","s2","s3"], "girl": ["s1","s2","s3"] },
    "doThis": { "before": "string", "after": "string", "reinforce": "string" },
    "avoidThis": "string",
    "pivot": "string",
    "whenToSeekSupport": "string",
    "afterStoryPrompt": "string",
    "endCardPrompt": "string"
  },
  "story_script": { "title": "string", "scenes": [ { "caption": "string", "image": "asset-key" } ] }
}
```

`framingDisclaimer` is a fixed string from the i18n module, not authored per entry. `doThis` uses parent-gender-neutral phrasing.

## Rules each entry must pass (lint plus human)

1. Plain simplified MSA, at most 14 words per sentence, addressing the parent in neutral phrasing («جرّب…»).
2. None of: مثبت علميًا، علاج، تشخيص، اضطراب، يضمن، في أيام قليلة. No diagnosis vocabulary.
3. Non-violent only: no threats, shaming, bribes as the default, or time-out as punishment.
4. Method comes from the fixed library: advance warning, naming emotions, two acceptable choices, positive reinforcement, social story, fixed routine.
5. `sayThis` sentences are short enough for a tired parent to say aloud and are gender-agreed for the child.
6. `whenToSeekSupport` names signs, never a diagnosis, and never promises an outcome.
7. Story script: calm ending, no fear, no punishment, ends with the parent–child prompt.

## Review and release

Status path: draft → in_review → released. Release records `reviewed_by` (a named human) and `reviewed_at` and requires lint to pass. A reviewed entry changed afterward becomes a new version in draft; existing snapshots are untouched. An early-childhood specialist reviewing is recommended and unsettled (project doc).

## Volume and order of work (for 2026-12-20)

13 entries x (1 header, 3 why, 6 say sentences, 3 do, avoid, pivot, support, 2 prompts) ≈ 22 short texts each, about 290 texts. Suggested order by likely demand: refuse_to_stop, refuse_food, refuse_share, stall_bedtime, scream_on_leaving, then the rest. Launch with whatever is released; the others show the fallback honestly.
