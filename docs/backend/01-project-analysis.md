# 01 — Project analysis

Version 0.1 · Status: Draft · Sources: project-doc.md, screens-manifest.json 2.1.0

## Product in one paragraph (Explicit)

A parent of a 3–5 year old describes one behavior situation through a bounded five-step intake. After a safety screen, the app shows a reviewed guidance card (say / do / avoid) and offers a calm story to watch together in a locked Kid Mode. A week after watching, the parent answers three questions. The change is expected to happen in the parent–child conversation, not in the video.

## Actors

ACT-001 Parent (authenticated via Clerk). ACT-002 Child (no account; only exists as a locked playback state of the parent's session). ACT-003 Content author/reviewer (offline, writes and releases library entries; no UI in v1). ACT-004 Operator (runs migrations, seeds content; no UI).

## What the backend must do

Own accounts' children and situations; run the safety screen; resolve and snapshot guidance from released content; manage story state (stub in v1); issue and verify Parent Gate challenges; compute check-in due dates and send reminders; export and delete data.

## What the backend must never do

Call a language model at runtime; show a parent anything from an unreleased entry; pass the note anywhere; return anything on the anti-field lists; expose a catalog of videos.

## Risks (from project doc, restated for backend)

RISK-001 harmful content looks fine (Critical): mitigated by release gating plus banned-phrase lint plus human review recorded per entry version.
RISK-002 content volume vs date (Critical, ISS-004).
RISK-003 safety screening false negatives (High): rule-based and conservative; a flagged case is cheap, a missed one is not.
RISK-004 children's data (High): minimal fields, hard delete, no analytics identifiers.
RISK-005 story assets not ready (Medium): guidance never waits for the story.
RISK-006 Parent Gate bypass by tab close (Low, accepted).

## Conflicts resolved

See issues-log ISS-001 to ISS-003, ISS-010, ISS-011.
